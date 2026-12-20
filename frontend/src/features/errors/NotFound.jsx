export default function NotFound({ resource }) {
  if (resource) {
    return <h1>404 - Resource not found!</h1>;
  }
  return <h1>404 - Page not found!</h1>;
}
