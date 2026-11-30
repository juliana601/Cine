import MovieDetail from '../../../catalog/MovieDetail';
export default async function MoviePage({params}){const {id}=await params;return <MovieDetail id={id}/>;}
