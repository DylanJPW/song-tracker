package com.personalProjects.songTrackerBackend.client;

import com.personalProjects.songTrackerBackend.exceptions.SpotifyUnavailableException;
import org.apache.hc.core5.http.ParseException;
import org.springframework.stereotype.Component;
import se.michaelthelin.spotify.SpotifyApi;
import se.michaelthelin.spotify.exceptions.SpotifyWebApiException;
import se.michaelthelin.spotify.model_objects.credentials.ClientCredentials;
import se.michaelthelin.spotify.model_objects.specification.Paging;
import se.michaelthelin.spotify.model_objects.specification.Track;

import java.io.IOException;
import java.time.Instant;

@Component
public class SpotifyClient {

    private final SpotifyApi spotifyApi;

    private Instant expiresAt;

    public SpotifyClient(SpotifyApi spotifyApi) {
        this.spotifyApi = spotifyApi;
    }

    public Paging<Track> searchTracks(String query) throws IOException, SpotifyWebApiException, ParseException {
        return authenticatedApi()
                .searchTracks(query)
                .limit(10)
                .build()
                .execute();
    }

    public Track getTrack(String spotifyId) throws IOException, SpotifyWebApiException, ParseException {
        return authenticatedApi()
                .getTrack(spotifyId)
                .build()
                .execute();
    }

    private SpotifyApi authenticatedApi() {
        if (expiresAt == null || Instant.now().isAfter(expiresAt)) {
            try {
                ClientCredentials credentials = spotifyApi.clientCredentials()
                        .build()
                        .execute();

                spotifyApi.setAccessToken(credentials.getAccessToken());
                expiresAt = Instant.now().plusSeconds(credentials.getExpiresIn() - 60);
            } catch (IOException | SpotifyWebApiException | ParseException e) {
                throw new SpotifyUnavailableException(e);
            }
        }

        return spotifyApi;
    }
}