import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Playlist } from '@mono-repo/models';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private dailyPlaylist = `${environment.apiUrl}/media/podcast/dailyPlaylist`;
  private latestPlaylist = `${environment.apiUrl}/media/podcast/latestPlaylist`;
  private favPlaylist = `${environment.apiUrl}/media/podcast/favPlaylist`;
  private chartPlaylist = `${environment.apiUrl}/media/podcast/chineseChartPlaylist`;
  private musicPlaylist = `${environment.apiUrl}/media/podcast/music`;
  private favouriteMusicPlaylist = `${environment.apiUrl}/media/podcast/favouriteMusic`;
  private updatePlaylist = `${environment.apiUrl}/execute/media/updatePlaylist`;
  private generatePlaylistJob = `${environment.apiUrl}/batch/generate-playlist`;

  constructor(private http: HttpClient) { }

  getChartPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.chartPlaylist);
  }

  getMusicPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.musicPlaylist);
  }

  getFavMusicPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.favouriteMusicPlaylist);
  }

  setFavMusicPlaylist(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.favouriteMusicPlaylist, data);
  }

  getFavPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.favPlaylist);
  }

  getDailyPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.dailyPlaylist);
  }

  setDailyPlaylist(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.dailyPlaylist, data);
  }

  getLatestPlaylist(): Observable<Array<Playlist>> {
    return this.http.get<Array<Playlist>>(this.latestPlaylist);
  }

  setLatestPlaylist(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.latestPlaylist, data);
  }

  setFavPlaylist(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.favPlaylist, data);
  }

  setChartPlaylist(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.chartPlaylist, data);
  }

  updateDailyPlaylist(): Observable<Playlist> {
    let params = new HttpParams();
    params = params.append('msg', `Generate Playlist`);
    return this.http.get<Playlist>(this.generatePlaylistJob, { responseType: 'text' as 'json', params });
  }

  updatePlaylists(data): Observable<Array<Playlist>> {
    return this.http.post<Array<Playlist>>(this.updatePlaylist, data, { responseType: 'text' as 'json' });
  }
}
