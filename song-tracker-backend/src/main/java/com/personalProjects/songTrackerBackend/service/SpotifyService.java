package com.personalProjects.songTrackerBackend.service;

import com.personalProjects.songTrackerBackend.client.SpotifyClient;
import com.personalProjects.songTrackerBackend.exceptions.SpotifyUnavailableException;
import com.personalProjects.songTrackerBackend.exceptions.TrackNotFoundException;
import com.personalProjects.songTrackerBackend.model.SongSearchResult;
import org.apache.hc.core5.http.ParseException;
import org.springframework.stereotype.Service;
import se.michaelthelin.spotify.exceptions.SpotifyWebApiException;
import se.michaelthelin.spotify.exceptions.detailed.BadRequestException;
import se.michaelthelin.spotify.exceptions.detailed.NotFoundException;
import se.michaelthelin.spotify.model_objects.specification.Paging;
import se.michaelthelin.spotify.model_objects.specification.Track;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Service
public class SpotifyService {

    private final SpotifyClient spotifyClient;

    public SpotifyService(SpotifyClient spotifyClient) {
        this.spotifyClient = spotifyClient;
    }

    public List<SongSearchResult> searchTracks(String query) {
        try {
            Paging<Track> paging = spotifyClient.searchTracks(query);

            return Arrays.stream(paging.getItems())
                    .map(this::mapTrack)
                    .toList();
        } catch (IOException | SpotifyWebApiException | ParseException e) {
            throw new SpotifyUnavailableException(e);
        }
    }

    public SongSearchResult getTrack(String spotifyId) {
        try {
            return mapTrack(spotifyClient.getTrack(spotifyId));
        } catch (NotFoundException | BadRequestException e) {
            throw new TrackNotFoundException(spotifyId);
        } catch (IOException | SpotifyWebApiException | ParseException e) {
            throw new SpotifyUnavailableException(e);
        }
    }

    private SongSearchResult mapTrack(Track track) {
        return new SongSearchResult(
                track.getId(),
                track.getName(),
                track.getArtists()[0].getName(),
                track.getAlbum().getName(),
                track.getAlbum().getImages().length > 0
                        ? track.getAlbum().getImages()[0].getUrl()
                        : null
        );
    }
}