package com.personalProjects.songTrackerBackend.auth;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JWTUtilTest {

    private static final String SECRET = "+UsmAq3XRPudPKF4Td+jcwryTp5+qIhZ3fE+0vO6rfBmjF831uIzRN9xGinkqvjTO8RANe7rq/TiTWNyp/j1Ew==";
    private static final String OTHER_SECRET = "c2VjcmV0LWtleS1mb3ItYS1kaWZmZXJlbnQtc2VydmVyLXRoYXQtaXMtbG9uZy1lbm91Z2g=";
    private static final long ONE_HOUR_MS = 60 * 60 * 1000;

    private final JWTUtil jwtUtil = new JWTUtil(SECRET, ONE_HOUR_MS);

    @Test
    void generateAndExtractUsername() {
        String token = jwtUtil.generateToken("testUser");

        assertEquals("testUser", jwtUtil.extractUsername(token));
        assertTrue(jwtUtil.isTokenValid(token, "testUser"));
    }

    @Test
    void invalidUsernameFailsValidation() {
        String token = jwtUtil.generateToken("testUser");

        assertFalse(jwtUtil.isTokenValid(token, "other"));
    }

    @Test
    void expiryComesFromTheConfiguredExpirationTime() {
        long before = System.currentTimeMillis();
        String token = jwtUtil.generateToken("testUser");

        Date expiration = Jwts.parser()
                .verifyWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(SECRET)))
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getExpiration();

        long expectedMs = before + ONE_HOUR_MS;
        assertTrue(Math.abs(expiration.getTime() - expectedMs) < 2_000);
    }

    @Test
    void expiredTokenIsRejected() {
        JWTUtil alreadyExpired = new JWTUtil(SECRET, -5_000);
        String token = alreadyExpired.generateToken("expiredUser");

        assertThrows(ExpiredJwtException.class, () -> jwtUtil.isTokenValid(token, "expiredUser"));
    }

    @Test
    void tokenSignedWithADifferentKeyIsRejected() {
        String forged = new JWTUtil(OTHER_SECRET, ONE_HOUR_MS).generateToken("testUser");

        assertThrows(JwtException.class, () -> jwtUtil.extractUsername(forged));
    }
}