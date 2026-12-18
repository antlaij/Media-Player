import { Component, HostListener, OnInit } from '@angular/core';
import { AudioService } from '../../services/audio.service';
import { DataService } from '../../services/data.service';
import { GridApi, ColumnApi, RowClickedEvent, GridOptions } from 'ag-grid-community';

import { IconRendererComponent } from 'libs/tn-ui/src/lib/module/ag-grid/renderers/icon-renderer/icon-renderer.component';
import { HttpErrorResponse } from '@angular/common/http';
import { FilePaths, FolderPaths } from '@mono-repo/configuration';
import { playlist, StreamState } from '@mono-repo/models';
import { map, switchMap } from 'rxjs';

const FOLDER_PATHS = new FolderPaths();
const FILE_PATHS = new FilePaths();

@Component({
  selector: 'mono-repo-apps-audio-player',
  templateUrl: './audio-player.component.html',
  styleUrls: ['./audio-player.component.scss']
})
export class AudioPlayerComponent {
  files: Array<any> = [];
  state: StreamState;
  currentFile: any = {};
  selectedPlaylist = 'daily';
  isSavingPlaylist = false;
  skipTimeInSec = 20;
  enableAutoPlay = false;

  // ag grid
  private gridApi: GridApi;
  private gridColumnApi: ColumnApi;
  public gridOptions: GridOptions;

  public defaultColDef = {
    sortable: true,
    filter: true,
    floatingFilter: true,
  };

  public columnDefs = [
    // {field: 'name', width: 200, cellRenderer: (params) => { return '<i class="fas fa-music"></i>';}, extData: {icon: 'music'} },
    {
      colId: 'icon',
      field: '',
      width: 60,
      autoHeight: false,
      sortable: false,
      filter: false,
      cellRendererFramework: IconRendererComponent,
      cellRendererParams: { setting: { icon: 'music_note' } }
    },
    {
      colId: 'name',
      field: 'name',
      width: 700,
      autoHeight: false,
      cellStyle: { 'line-height': 'normal' }
    },
    {
      colId: 'artist',
      field: 'artist',
      width: 650,
      autoHeight: false,
      cellStyle: { 'line-height': 'normal' }
    },
    {
      headerName: 'Pause at',
      width: 80,
      field: 'state.readableCurrentTime',
      autoHeight: false,
      sortable: false,
      filter: false,
      cellStyle: { 'line-height': 'normal' }
    },
    {
      headerName: 'Playing',
      width: 80,
      field: 'state.playing',
      autoHeight: false,
      sortable: false,
      filter: false,
      rowDrag: true,
      cellStyle: { 'line-height': 'normal' },
      cellRendererFramework: IconRendererComponent,
      cellRendererParams: { setting: { icon: 'volume_up', condition: 'state.playing' } }
    }
  ];

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.changeGridColumnState();
  }

  constructor(
    private audioService: AudioService,
    private audioDataService: DataService
  ) {
    this.gridOptions = <GridOptions>{
        context: {
            componentParent: this
        }
      };
    this.loadPlaylist();

    // listen to stream state
    this.audioService.getState().subscribe(state => {
      this.state = state;
      if (this.currentFile.file) {
        this.currentFile.file['state'] = this.state;
      }
      // console.log('this.state', this.state);
      // console.log('this.currentFile', this.currentFile);
      // console.log('this.state.playing', this.state.playing);
      // console.log('this.currentFile.index', this.currentFile.index);
      // console.log('this.enableAutoPlay', this.enableAutoPlay);
      this.updateCurrentState(this.state, this.currentFile.index);
      if(this.enableAutoPlay && this.currentFile.index && this.state.currentTime >= this.state.duration && this.state.playing === false && this.currentFile.index >= 0 && this.currentFile.index < this.files.length) {
        // console.log('File stoped');
        // console.log('this.files.length', this.files.length);
        this.next();
      }
      // console.log('');
    });

    audioService.audioStop$.subscribe(stopEvent => {
      console.log('stopEvent', stopEvent);
    });
  }

  playStream(url) {
    this.audioService.playStream(url).subscribe(events => {
      // listening for fun here
      // console.log('playStream.events', events);
    });
  }

  openFile(file, index) {
    this.currentFile = { index, file };
    this.audioService.stop();
    this.playStream(file.url);
    if (file.state) {
      this.switchToTime(file.state.currentTime);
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

  rewind() {
    this.switchToTime(this.state.currentTime - this.skipTimeInSec);
  }

  next() {
    const index = this.currentFile.index + 1;
    const file = this.files[index];
    this.gridOptions.api.forEachNode(node=> (node.rowIndex === index) && node.setSelected(true));
    this.openFile(file, index);
  }

  fastForward() {
    // console.log('readableCurrentTime', this.state.readableCurrentTime);
    // console.log('currentTime', this.state.currentTime);
      this.switchToTime(this.state.currentTime + this.skipTimeInSec);
  }

  previous() {
    const index = this.currentFile.index - 1;
    const file = this.files[index];
    this.openFile(file, index);
  }

  isFirstPlaying() {
    return this.currentFile.index === 0;
  }

  public get canSavePlaylist() {
    return this.selectedPlaylist === 'favMusic';
  }

  public get canAddPlaylist() {
    return this.selectedPlaylist === 'music';
  }

  isLastPlaying() {
    return this.currentFile.index === this.files.length - 1;
  }

  onSliderChangeEnd(change) {
    // console.log('change.value', change.value);
      this.switchToTime(change.value);
  }

  onGridReady(params) {
    this.gridApi = params.api;
    this.gridColumnApi = params.columnApi;

    this.changeGridColumnState();

    // this.gridApi.sizeColumnsToFit();
    // this.gridColumnApi.autoSizeColumns(['name', 'artist'], false);
  }

  onRowClicked(evt: RowClickedEvent) {
    // console.log('currentFile', this.currentFile);
    this.state.playing = false;
    this.updateCurrentState(this.state, this.currentFile.index);
    this.openFile(evt.data, evt.rowIndex);
  }

  getRowNodeId = (data): string => {
    return data.url;
  };

  playlistChanged = (evt): void => {
    if (this.selectedPlaylist === 'daily') {
      // get media files
      this.audioDataService.getDailyPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    } else if (this.selectedPlaylist === 'archived') {
      // get media files
      this.audioDataService.getFavPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    } else if (this.selectedPlaylist === 'chart') {
      // get media files
      this.audioDataService.getChartPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    } else if (this.selectedPlaylist === 'music') {
      // get media files
      this.audioDataService.getMusicPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    } else if (this.selectedPlaylist === 'favMusic') {
      // get media files
      this.audioDataService.getFavMusicPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    } else if (this.selectedPlaylist === 'latest') {
      // get media files
      this.audioDataService.getLatestPlaylist().subscribe({ next: this.onPlaylistArrived, error: this.onApiFail, complete: this.onApiCompleted });
    }
  }

  savePlaylist = (): void => {
    if (!this.canSavePlaylist) {
      return;
    }
    // console.log('this.gridApi.getModel()', this.gridApi.getModel());
    let rowData = [];
    this.gridApi.forEachNode(node => rowData.push(node.data));
    console.log('rowData and save', rowData);
    this.audioDataService.setFavMusicPlaylist(rowData).subscribe(data => {
      console.log('setFavMusicPlaylist - (data)', data);
    });
  }

  addToFavPlaylist = (): void => {
    if (!this.canAddPlaylist) {
      return;
    }
    // console.log('this.gridApi.getModel()', this.gridApi.getModel());
    let selectedRows = this.gridApi.getSelectedRows();
    if(selectedRows.length === 0) {
      return;
    }
    let rowData: playlist = selectedRows[0];
    rowData = { name: rowData.name, artist: rowData.artist, url: rowData.url };
    console.log('Selected rowData', rowData);

    this.audioDataService.getFavMusicPlaylist()
    .pipe(
      map((playlist) => ([rowData, ...playlist])),
      switchMap((rowData) => this.audioDataService.setFavMusicPlaylist(rowData)),
    )
    .subscribe({ next: (data) => {
      console.log('addToFavPlaylist.setFavMusicPlaylist - (data)', data);
    }, error: this.onApiFail, complete: this.onApiCompleted });
  }

  generatePlaylist = (): void => {
    // console.log('this.state.playing', this.state.playing);
    // console.log('this.selectedPlaylist', this.selectedPlaylist);
    this.isSavingPlaylist = true;
    if (this.selectedPlaylist === 'daily') {
      // console.log('call updateDailyPlaylist for daily');
      // get media files
      this.audioDataService.updateDailyPlaylist().subscribe(resposneData => {
        // console.log('updateDailyPlaylist', resposneData);
        this.playlistChanged(this.selectedPlaylist);
      },
        this.onApiFail,
        this.onApiCompleted
      );
    } else if (this.selectedPlaylist === 'archived') {
      // get media files
      this.audioDataService.updatePlaylists(
        {
          sourceFolders: [
            'M:\\Radio\\A1-Radio\\Cow-Wong',
            'M:\\Radio\\A1-Radio\\Hong',
            'M:\\Radio\\A1-Radio\\Morning',
            'M:\\Radio\\Fairchild_Radio\\Star\\2020',
            'M:\\Radio\\Fairchild_Radio\\醫學新世代',
            'M:\\Radio\\MyRadio\\Movies',
            'M:\\Radio\\MyRadio\\Mystery',
            'M:\\Radio\\MyRadio\\MyUniversity',
            'M:\\Radio\\MyRadio\\wine',
            'M:\\Radio\\MyRadio\\txt',
            'M:\\Radio\\RTHK\\2000_Song',
            'M:\\Radio\\RTHK\\ChinesePopChart',
            'M:\\Radio\\RTHK\\FootPrint',
            'M:\\Radio\\RTHK\\Forensic_institute',
            'M:\\Radio\\RTHK\\freeaswind',
            'M:\\Radio\\RTHK\\ManKam',
            'M:\\Radio\\RTHK\\morningsuite',
            'M:\\Radio\\RTHK\\Walk_Along',
            'M:\\Radio\\RTHK\\Weekendlover',
          ],
          outputPath: FILE_PATHS.MEDIA.myFavPlaylistJson,
          arhivePlaylistPath: FILE_PATHS.MEDIA.achrivedPlaylist
        }
      ).subscribe(resposneData => {
        // console.log('updatePlaylists', resposneData);
        this.playlistChanged(this.selectedPlaylist);
      },
        this.onApiFail,
        this.onApiCompleted
      );
    }
  }

  private updateCurrentState = (state, index): void => {
    if (index >= 0) {
      // console.log('this.state.playing', this.state.playing);
      this.files[index].state = state;
      // console.log('this.files', this.files[index].state.playing);
      let rowNode = this.gridApi.getRowNode(this.files[index].url);
      rowNode.setData(this.files[index]);
      // console.log('rowNode', rowNode);
    }
  }

  private onPlaylistArrived = (playlist: any[]): void => {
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
          // console.log('setDailyPlaylist.data', data);
        });
        break;
      case 'latest':
        this.audioDataService.setLatestPlaylist(this.files).subscribe(data => {
          // console.log('setFavPlaylist.data', data);
        });
        break;
      case 'archived':
        this.audioDataService.setFavPlaylist(this.files).subscribe(data => {
          // console.log('setFavPlaylist.data', data);
        });
        break;
      case 'chart':
        this.audioDataService.setChartPlaylist(this.files).subscribe(data => {
          // console.log('setChartPlaylist.data', data);
        });
        break;
      default:
        break;
    }
  }

  private changeGridColumnState = () => {
    // console.log('window.innerWidth', window.innerWidth);
    let hideColumn = false;
    if (this.gridColumnApi && window.innerWidth <= 1000) {
      hideColumn = true;
    }
    this.gridColumnApi.applyColumnState({
      state: [
        {
          colId: 'icon',
          hide: hideColumn,
        },
        {
          colId: 'artist',
          hide: hideColumn,
        },
      ],
    });
  }

  private switchToTime(timestamp) {
    // console.log('change.value', change.value);
    this.audioService.seekTo(timestamp);
    setTimeout(() => {
      this.writeCurrentPlayListToServer();
    }, 500);
  }


}
