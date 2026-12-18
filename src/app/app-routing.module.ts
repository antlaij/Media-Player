import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AudioPlayerSingleComponent } from './audio-player-single/audio-player-single.component';
import { AudioPlayerComponent } from './components/audio-player/audio-player.component';

const routes: Routes = [
    { path: '', component: AudioPlayerComponent },
    { path: 'play', component: AudioPlayerSingleComponent },
    { path: '**', redirectTo: '' }
];

@NgModule({
    imports: [
      RouterModule.forRoot(routes, { initialNavigation: 'enabled', relativeLinkResolution: 'legacy' })
    ],
    exports: [RouterModule],
})
export class AppRoutingModule {}
