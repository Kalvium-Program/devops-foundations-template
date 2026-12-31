#!/usr/bin/env bash

failed=0

check_tool() {
  local tool="$1" label="$2" pattern="$3" output version

  if ! command -v "$tool" >/dev/null 2>&1; then
    printf 'FAIL %s: %s command not found. Check the installation and reopen the terminal.\n' "$label" "$tool"
    failed=1
    return
  fi

  # Keep only a recognized version from the first line. Do not print paths,
  # error output, the VS Code build ID, or other machine-specific details.
  if ! output=$("$tool" --version 2>/dev/null); then
    printf 'FAIL %s: %s --version did not run successfully.\n' "$label" "$tool"
    failed=1
    return
  fi

  output=${output%%$'\n'*}
  output=${output%$'\r'}
  if [[ ! $output =~ $pattern ]]; then
    printf 'FAIL %s: %s --version did not report a recognized version.\n' "$label" "$tool"
    failed=1
    return
  fi

  version=${BASH_REMATCH[1]}
  if [[ $tool == node && ${version%%.*} != v24 ]]; then
    printf 'FAIL %s: found %s; expected major version 24.\n' "$label" "$version"
    failed=1
    return
  fi

  printf 'PASS %s: %s\n' "$label" "$version"
}

check_tool git 'Git' '^git version ([0-9]+\.[0-9]+\.[0-9]+(\.[0-9]+)?(\.windows\.[0-9]+)?)([[:space:]]|$)'
check_tool node 'Node.js 24' '^(v[0-9]+\.[0-9]+\.[0-9]+)$'
check_tool code 'VS Code' '^([0-9]+\.[0-9]+\.[0-9]+(-insider)?)$'

exit "$failed"
