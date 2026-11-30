package com.personalProjects.songTrackerBackend.exceptions;

public class SpotifyUnavailableException extends RuntimeException {
    public SpotifyUnavailableException(Throwable cause) {
        super("Spotify request failed", cause);
    }
}
