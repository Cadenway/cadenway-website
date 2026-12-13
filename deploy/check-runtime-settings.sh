#!/bin/sh
# Checks the runtime settings of the image at start-up, before nginx-unprivileged renders
# /etc/nginx/templates with them (its 20-envsubst-on-templates.sh): the Dockerfile copies this file
# into /docker-entrypoint.d/ under a name that sorts first. Each setting is written into the nginx
# configuration and, through sub_filter, into every HTML page, so a quote, a space, a path or another
# scheme would break the configuration or the pages. A refused setting stops the container, with a
# message naming it, instead of serving pages built from it.
#
# - WEBAPP_ORIGIN, API_ORIGIN, UPDATES_ORIGIN: an origin, http:// or https://, a host name in
#   lowercase letters, digits, hyphens and dots, and an optional port; nothing else.
# - DESKTOP_ENVIRONMENT: staging or production.
set -eu

refused=0
newline='
'

# Reports a refused setting on standard error and remembers it, so every refusal is listed.
refuse() {
  printf '%s: %s %s, not "%s".\n' "$0" "$1" "$2" "$3" >&2
  refused=1
}

# Accepts an origin: scheme, host name and optional port (1 to 65535), on one line.
check_origin() {
  case $2 in
    *"$newline"*)
      refuse "$1" 'must be an origin on one line, such as https://app.cadenway.com' "$2"
      return
      ;;
  esac
  label='[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?'
  if ! printf '%s' "$2" | grep -Eq "^https?://$label(\\.$label)*(:[0-9]{1,5})?\$"; then
    refuse "$1" 'must be an origin (http or https, a lowercase host name, an optional port, no path)' "$2"
    return
  fi
  case ${2#*://} in
    *:*)
      port=${2##*:}
      if [ "$port" -lt 1 ] || [ "$port" -gt 65535 ]; then
        refuse "$1" 'must name a port from 1 to 65535' "$2"
      fi
      ;;
  esac
}

check_origin WEBAPP_ORIGIN "${WEBAPP_ORIGIN-}"
check_origin API_ORIGIN "${API_ORIGIN-}"
check_origin UPDATES_ORIGIN "${UPDATES_ORIGIN-}"

case ${DESKTOP_ENVIRONMENT-} in
  staging | production) ;;
  *) refuse DESKTOP_ENVIRONMENT 'must be staging or production' "${DESKTOP_ENVIRONMENT-}" ;;
esac

if [ "$refused" -ne 0 ]; then
  printf '%s: refusing to start with the settings above.\n' "$0" >&2
  exit 1
fi
