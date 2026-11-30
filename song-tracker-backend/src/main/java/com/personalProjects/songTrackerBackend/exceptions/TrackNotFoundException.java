package com.personalProjects.songTrackerBackend.exceptions;

public class TrackNotFoundException extends RuntimeException {
    public TrackNotFoundException(String spotifyId) {
        super("No Spotify track with id '" + spotifyId + "'");
    }
}
