import { HttpErrorResponse } from '@angular/common/http';
import { Component, HostListener, OnInit } from '@angular/core';
import { RowClickedEvent } from 'ag-grid-community';
import { AudioService } from '../services/audio.service';
import { DataService } from '../services/data.service';
import { FilePaths, FolderPaths } from '@mono-repo/configuration';
import { ActivatedRoute } from '@angular/router';
import { Playlist, StreamState } from '@mono-repo/models';

const FOLDER_PATHS = new FolderPaths();
const FILE_PATHS = new FilePaths();

@Component({
  selector: 'mono-repo-audio-player-single',
  templateUrl: './audio-player-single.component.html',
  styleUrls: ['./audio-player-single.component.scss']
})
export class AudioPlayerSingleComponent implements OnInit {
  files: Array<Playlist> = [];
  state: StreamState;
  currentFile: any = {};
  selectedPlaylist = 'daily';
  isSavingPlaylist = false;


  @HostListener('window:resize', ['$event'])
  onResize(event) {
  }

  constructor(
    private route: ActivatedRoute,
    private audioService: AudioService,
    private audioDataService: DataService
  ) {
    this.loadPlaylist();

    // listen to stream state
    this.audioService.getState().subscribe(state => {
      this.state = state;
      if (this.currentFile.file) {
        this.currentFile.file['state'] = this.state;
      }
      // console.log('this.currentFile', this.currentFile);
      // console.log('this.state.playing', this.state.playing);
      // console.log('this.currentFile.index', this.currentFile.index);
      this.updateCurrentState(this.state, this.currentFile.index);
    });
  }

  ngOnInit() {
    this.route.queryParams
      .subscribe(params => {
        console.log('params', params);
      }
    );
  }

  playStream(url) {
    this.audioService.playStream(url).subscribe(events => {
      // listening for fun here
      console.log('playStream.events', events);
    });
  }

  openFile(file, index) {
    this.currentFile = { index, file };
    this.audioService.stop();
    this.playStream(file.url);
    if (file.state) {
      this.audioService.seekTo(file.state.currentTime);
    }
  }

  pause() {
    this.audioService.pause();
    this.writeCurrentPlayListToServer();
  }

  play() {
    this.audioService.play();
  }

  stop() {
    this.audioService.stop();
  }

  next() {
    const index = this.currentFile.index + 1;
    const file = this.files[index];
    this.openFile(file, index);
  }

  previous() {
    const index = this.currentFile.index - 1;
    const file = this.files[index];
    this.openFile(file, index);
  }

  isFirstPlaying() {
    return this.currentFile.index === 0;
  }

  isLastPlaying() {
    return this.currentFile.index === this.files.length - 1;
  }

  onSliderChangeEnd(change) {
    this.audioService.seekTo(change.value);
    setTimeout(() => {
      this.writeCurrentPlayListToServer();
    }, 500);
  }

  onRowClicked(evt: RowClickedEvent) {
    this.state.playing = false;
    this.updateCurrentState(this.state, this.currentFile.index);
    this.openFile(evt.data, evt.rowIndex);
  }

  getRowNodeId = (data): string => {
    return data.url;
  };

  private updateCurrentState = (state, index): void => {
    if (index >= 0) {
      // console.log('this.state.playing', this.state.playing);
      this.files[index].state = state;
    }
  }

  private onPlaylistArrived = (playlist: Playlist[]): void => {
    this.files = playlist;
  }

  private onApiFail = (error: HttpErrorResponse): void => {
    console.error('AudioPlayerComponent.onApiFail', error);
    this.isSavingPlaylist = false;
  }

  private onApiCompleted = (): void => {
    this.isSavingPlaylist = false;
  }

  private loadPlaylist = (): void => {
    // get media files
    this.audioDataService.getDailyPlaylist().subscribe(files => {
      this.files = files;
    });
  }

  private writeCurrentPlayListToServer = (): void => {
    switch (this.selectedPlaylist) {
      case 'daily':
        this.audioDataService.setDailyPlaylist(this.files).subscribe(data => {
          console.log('setDailyPlaylist.data', data);
        });
        break;
      case 'archived':
        this.audioDataService.setFavPlaylist(this.files).subscribe(data => {
          console.log('setFavPlaylist.data', data);
        });
        break;
      case 'chart':
        this.audioDataService.setChartPlaylist(this.files).subscribe(data => {
          console.log('setChartPlaylist.data', data);
        });
        break;
      default:
        break;
    }
  }



}
