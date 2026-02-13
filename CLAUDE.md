# NIS2Check web application

## Stack

- Backend and Webserver: Go 1.26
- Front end: Svelte 5.50.3
- Data pipelines (only if required): Python 3.12
- Docker and Docker Compose
- Storage: User's Browser

## CI/CD

The application will be deployed on a single node running docker and docker compose, with local CI/CD pipelines that involve SSH to the remote node (a Raspberry Pi 4B).

The application will sit behind a reverse proxy (Traefik) so no TLS is required since it will be handled by traefik entirely.

## UX/UI Design principles

- Font Family: Noto
- White is always: #F2F2F2
- Black is always: #222222
- The color scheme must be monochrome based on the White and Black mentioned before
- The only exception from the monochrome rule is when coloring charts, you can use other color schemes in that case
- The UX/UI style must resemble Google Cloud Platform
