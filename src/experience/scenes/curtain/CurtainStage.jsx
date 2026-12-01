import ExperienceCanvas from '../../ExperienceCanvas';
import StageCamera from '../../cameras/StageCamera';
import BehindTheCurtain from './BehindTheCurtain';
import CinemaRoom from '../cinema/CinemaRoom';
import PosterGallery from '../gallery/PosterGallery';
import {previewMovies} from '../../../catalog/preview';
export default function CurtainStage({motion,onReady,onFailure,onContextLost,onContextRestored,running,movies,onSelect,onOpen}){
 return <ExperienceCanvas onReady={onReady} onFailure={onFailure} onContextLost={onContextLost} onContextRestored={onContextRestored} running={running}>
  <StageCamera motion={motion}/>
  <BehindTheCurtain motion={motion}/>
  <CinemaRoom motion={motion} movie={movies.find(m=>m.backdrop_path)||previewMovies.find(m=>m.backdrop_path)}/>
  <PosterGallery movies={movies} motion={motion} onSelect={onSelect} onOpen={onOpen}/>
 </ExperienceCanvas>;
}
