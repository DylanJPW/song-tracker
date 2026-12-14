package com.personalProjects.songTrackerBackend.auth;

import com.personalProjects.songTrackerBackend.model.User;
import com.personalProjects.songTrackerBackend.repository.UserRepository;
import com.personalProjects.songTrackerBackend.service.SpotifyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ErrorDispatchIntegrationTest {

    private static final String USERNAME = "error-dispatch-user";

    private static final HttpClient HTTP = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .build();

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private JWTUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private SpotifyService spotifyService;

    @BeforeEach
    void createUser() {
        if (!userRepository.existsByUsername(USERNAME)) {
            userRepository.save(new User(USERNAME, "unused-password"));
        }
    }

    @Test
    void unknownPathIsA404ForALoggedInUser() throws Exception {
        HttpResponse<String> response = send(request("/api/does-not-exist")
                .header("Authorization", bearerToken())
                .GET());

        assertEquals(404, response.statusCode());
    }

    @Test
    void missingSavedSongIsA404ForALoggedInUser() throws Exception {
        HttpResponse<String> response = send(request("/api/user-songs/999999")
                .header("Authorization", bearerToken())
                .header("Content-Type", "application/json")
                .method("PATCH", HttpRequest.BodyPublishers.ofString("{}")));

        assertEquals(404, response.statusCode());
    }

    @Test
    void protectedEndpointStillNeedsAToken() throws Exception {
        HttpResponse<String> response = send(request("/api/user-songs").GET());

        assertEquals(401, response.statusCode());
    }

    @Test
    void requestStraightToErrorStillNeedsAToken() throws Exception {
        HttpResponse<String> response = send(request("/error").GET());

        assertEquals(401, response.statusCode());
    }

    private String bearerToken() {
        return "Bearer " + jwtUtil.generateToken(USERNAME);
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
    }

    private HttpResponse<String> send(HttpRequest.Builder builder)
            throws IOException, InterruptedException {
        return HTTP.send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }
}