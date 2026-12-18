import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { AgGridModule } from 'ag-grid-angular';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { TnUiModule, TnAgGridModule } from '@mono-repo/tn-ui';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { AudioPlayerComponent } from './components/audio-player/audio-player.component';
import { AppRoutingModule } from './app-routing.module';
import { MaterialModule } from './material.module';
import { AudioPlayerSingleComponent } from './audio-player-single/audio-player-single.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [AppComponent, AudioPlayerComponent, AudioPlayerSingleComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    TnAgGridModule,
    MaterialModule,
    BrowserAnimationsModule,
    AgGridModule.withComponents([]),
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
