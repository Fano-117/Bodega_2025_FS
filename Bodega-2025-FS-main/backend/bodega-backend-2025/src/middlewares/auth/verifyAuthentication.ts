import { NextFunction, Request, Response } from "express";
import https from "https";
import fetch from "node-fetch";
import { AuthenticationResponse } from "../../types";

const AUTH_API_URL = "https://sistemas/computos2025/api/Auth/status";

const httpsAgent = new https.Agent({
  rejectUnauthorized: process.env.NODE_ENV == "development",
});

export default async function verifyAuthentication(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authToken = req.cookies["auth_token"];
    // Validate authentication token presence
    if (!authToken) {
      res.status(401).json({
        code: "AUTH_TOKEN_MISSING",
        message: "Authentication required",
        resolution: "Please log in to access this resource",
      });
      return;
    }

    // Make authenticated request to auth service
    const response = await fetch(AUTH_API_URL, {
      method: "GET",
      headers: {
        Cookie: `auth_token=${authToken}`,
        "Content-Type": "application/json",
        "X-Client-Name": "bodega2025-service",
      },
      agent: httpsAgent,
      timeout: 10000,
    });

    // Handle unauthorized responses
    if (response.status === 401) {
      res
        .clearCookie("auth_token", {
          secure: true,
          httpOnly: true,
          sameSite: "strict",
          path: "/",
        })
        .status(401)
        .json({
          code: "SESSION_EXPIRED",
          message: "Your session has expired",
          action: "reauthenticate",
        });
      return;
    }

    // Handle other error statuses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Authentication service error:", {
        status: response.status,
        error: errorData,
      });

      res.status(502).json({
        code: "AUTH_SERVICE_UNAVAILABLE",
        message: "Authentication service is currently unreachable",
      });
      return;
    }

    // Validate response structure
    const authData: AuthenticationResponse = await response.json();
    if (!authData) {
      console.warn("Invalid authentication response:", authData);
      res.status(502).json({
        code: "INVALID_AUTH_RESPONSE",
        message: "Received invalid authentication data",
      });
      res.clearCookie("auth_token", {
        secure: true,
        httpOnly: true,
        sameSite: "strict",
        path: "/",
      });
      return;
    }

    // Attach user to request context
    req.user = {
      ...authData,
    };

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    // Handle SSL/TLS errors specifically
    if (error instanceof Error && "code" in error) {
      const sslError = error as NodeJS.ErrnoException;
      if (sslError.code?.includes("SSL")) {
        res.status(503).json({
          code: "SSL_HANDSHAKE_FAILED",
          message: "Secure connection to authentication service failed",
          technicalDetail:
            process.env.NODE_ENV === "production"
              ? undefined
              : sslError.message,
        });
        return;
      }
    }

    // Generic error response
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred during authentication",
    });
  }
}
