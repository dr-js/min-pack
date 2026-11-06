# syntax=docker/dockerfile:1.25.0

FROM alpine:3.24.3 AS builder

RUN apk add build-base unzip wget
RUN apk add meson ninja attr linux-headers musl-fts-dev

WORKDIR /build
RUN wget https://github.com/kmxz/overlayfs-tools/archive/950d0cf35e4f917b6836565d76e38bcf7fcf2d5f.zip -O overlayfs-tools-950d0cf35e4f917b6836565d76e38bcf7fcf2d5f.zip
RUN unzip overlayfs-tools-950d0cf35e4f917b6836565d76e38bcf7fcf2d5f.zip \
 && mv overlayfs-tools-950d0cf35e4f917b6836565d76e38bcf7fcf2d5f/* . \
 && rm -rf overlayfs-tools-950d0cf35e4f917b6836565d76e38bcf7fcf2d5f.zip overlayfs-tools-950d0cf35e4f917b6836565d76e38bcf7fcf2d5f

# Configure with Meson for static build
RUN meson setup /build/builddir/ --buildtype=release --prefer-static -Dc_args="-static" -Dc_link_args="-static"
RUN meson compile -C /build/builddir/

ARG BUILDARCH
RUN mv /build/builddir/overlay /overlay-linux-${BUILDARCH}
RUN mv /build/builddir/fsck.overlay /fsck.overlay-linux-${BUILDARCH}

# ---------
FROM scratch AS exporter
ARG BUILDARCH
COPY --from=builder /overlay-linux-${BUILDARCH} /overlay-linux-${BUILDARCH}
COPY --from=builder /fsck.overlay-linux-${BUILDARCH} /fsck.overlay-linux-${BUILDARCH}

# run with:
#   sudo docker pull docker/dockerfile:1.25.0 # pre-pull for faster build
#   cat Dockerfile | sudo docker build --output='type=local,dest=.' -
#   sudo chown "$(id -u):$(id -g)" ./*overlay*-linux-*64
