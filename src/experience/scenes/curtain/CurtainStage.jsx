import ExperienceCanvas from '../../ExperienceCanvas';
import StageCamera from '../../cameras/StageCamera';
import BehindTheCurtain from './BehindTheCurtain';
import CinemaRoom from '../cinema/CinemaRoom';
import PosterGallery from '../gallery/PosterGallery';
export default function CurtainStage({motion,onReady,onFailure,movies,onSelect}){
 return <ExperienceCanvas onReady={onReady} onFailure={onFailure}>
  <StageCamera motion={motion}/>
  <BehindTheCurtain motion={motion}/>
  <CinemaRoom motion={motion} movie={movies[0]}/>
  <PosterGallery movies={movies} motion={motion} onSelect={onSelect}/>
 </ExperienceCanvas>;
}
