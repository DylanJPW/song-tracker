package com.personalProjects.songTrackerBackend.service;

import com.personalProjects.songTrackerBackend.model.Song;
import com.personalProjects.songTrackerBackend.model.SongSearchResult;
import com.personalProjects.songTrackerBackend.repository.SongRepository;
import org.springframework.stereotype.Service;

@Service
public class SongService {
    private final SongRepository songRepository;
    private final SpotifyService spotifyService;

    public SongService(SongRepository songRepository, SpotifyService spotifyService) {
        this.songRepository = songRepository;
        this.spotifyService = spotifyService;
    }

    public Song getOrCreateFromSpotify(String spotifyId) {

        return songRepository.findBySpotifyId(spotifyId)
                .orElseGet(() -> {
                    SongSearchResult track = spotifyService.getTrack(spotifyId);

                    Song song = new Song(
                            track.spotifyId(),
                            track.title(),
                            track.artist(),
                            track.album(),
                            track.imageUrl()
                    );

                    return songRepository.save(song);
                });
    }
}