import Error403 from './Error403';

export default function Error401() {
  return <Error403 statusCode={401} />;
}
