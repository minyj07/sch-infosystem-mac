// scripts/third-party-notices.mjs 가 package-lock.json 에서 만든 파일 — 직접 고치지 말 것 (node scripts/third-party-notices.mjs)
/** 앱에 들어간 오픈소스 패키지의 라이선스 안내문 (설정 → 정보 → 오픈소스 라이선스). 항목은 '=' 72개 줄로 구분한다 */
export const THIRD_PARTY_NOTICES = `SCH Info — 오픈소스 라이선스 안내 (Third-Party Notices)
========================================================================

SCH Info(순천향 종합정보시스템 비공식 Android·iPhone 앱)에는 아래 오픈소스 소프트웨어가 들어 있으며, 각각 표시된 라이선스를 따릅니다.
이 안내문은 각 패키지에 들어 있는 라이선스 파일을 그대로 모은 것입니다 (같은 내용은 한 번만 실었습니다).
앱은 React Native 0.86.3 과 Expo SDK 57.0.31 로 만들었습니다. 목록에는 빌드할 때만 쓰이고 앱에는 들어가지 않는
패키지도 일부 섞여 있습니다.

앱에는 npm 패키지 외에 네이티브 라이브러리도 들어 있으며 각각의 라이선스를 따릅니다:
React Native 의 Fresco·Yoga·Hermes (MIT), OkHttp (Apache-2.0), AndroidX·Kotlin 표준 라이브러리 (Apache-2.0) 등.

만든 도구: mobile/scripts/third-party-notices.mjs (package-lock.json 기준, 직접 고치지 말 것) · 패키지 515개

목록
----
- @babel/code-frame 7.29.7 — MIT — https://github.com/babel/babel
- @babel/compat-data 7.29.7 — MIT — https://github.com/babel/babel
- @babel/core 7.29.7 — MIT — https://github.com/babel/babel
- @babel/generator 7.29.8 — MIT — https://github.com/babel/babel
- @babel/helper-annotate-as-pure 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-compilation-targets 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-create-class-features-plugin 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-create-regexp-features-plugin 7.29.10 — MIT — https://github.com/babel/babel
- @babel/helper-define-polyfill-provider 0.6.8 — MIT — https://github.com/babel/babel-polyfills
- @babel/helper-globals 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-member-expression-to-functions 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-module-imports 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-module-transforms 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-optimise-call-expression 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-plugin-utils 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-remap-async-to-generator 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-replace-supers 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-skip-transparent-expression-wrappers 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-string-parser 7.29.11 — MIT — https://github.com/babel/babel
- @babel/helper-validator-identifier 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-validator-option 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helper-wrap-function 7.29.7 — MIT — https://github.com/babel/babel
- @babel/helpers 7.29.10 — MIT — https://github.com/babel/babel
- @babel/parser 7.29.11 — MIT — https://github.com/babel/babel
- @babel/plugin-proposal-decorators 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-proposal-export-default-from 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-syntax-decorators 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-syntax-dynamic-import 7.8.3 — MIT — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-dynamic-import
- @babel/plugin-syntax-export-default-from 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-syntax-flow 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-syntax-jsx 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-syntax-nullish-coalescing-operator 7.8.3 — MIT — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-nullish-coalescing-operator
- @babel/plugin-syntax-optional-chaining 7.8.3 — MIT — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-optional-chaining
- @babel/plugin-syntax-typescript 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-async-generator-functions 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-async-to-generator 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-block-scoping 7.29.11 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-class-properties 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-class-static-block 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-classes 7.29.11 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-destructuring 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-export-namespace-from 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-flow-strip-types 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-for-of 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-logical-assignment-operators 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-modules-commonjs 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-named-capturing-groups-regex 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-nullish-coalescing-operator 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-object-rest-spread 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-optional-catch-binding 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-optional-chaining 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-parameters 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-private-methods 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-private-property-in-object 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-react-display-name 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-react-jsx 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-react-jsx-development 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-react-pure-annotations 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-runtime 7.29.7 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-typescript 7.29.9 — MIT — https://github.com/babel/babel
- @babel/plugin-transform-unicode-regex 7.29.7 — MIT — https://github.com/babel/babel
- @babel/preset-typescript 7.29.7 — MIT — https://github.com/babel/babel
- @babel/runtime 7.29.10 — MIT — https://github.com/babel/babel
- @babel/template 7.29.7 — MIT — https://github.com/babel/babel
- @babel/traverse 7.29.10 — MIT — https://github.com/babel/babel
- @babel/types 7.29.11 — MIT — https://github.com/babel/babel
- @expo/cli 57.0.32 — MIT — https://github.com/expo/expo
- @expo/code-signing-certificates 0.0.6 — MIT — https://github.com/expo/code-signing-certificates
- @expo/config 57.0.10 — MIT — https://github.com/expo/expo
- @expo/config-plugins 57.0.11 — MIT — https://github.com/expo/expo
- @expo/config-types 57.0.2 — MIT — https://github.com/expo/expo
- @expo/devcert 1.2.2 — MIT — https://github.com/expo/devcert
- @expo/devtools 57.0.1 — MIT — https://github.com/expo/expo
- @expo/dom-webview 57.0.1 — MIT — https://github.com/expo/expo
- @expo/env 2.4.3 — MIT — https://github.com/expo/expo
- @expo/env 2.4.3 — MIT — https://github.com/expo/expo
- @expo/env 2.4.3 — MIT — https://github.com/expo/expo
- @expo/env 2.5.3 — MIT — https://github.com/expo/expo
- @expo/expo-modules-macros-plugin 0.6.1 — MIT — https://github.com/expo/expo-modules-macros-plugin
- @expo/fingerprint 0.20.14 — MIT — https://github.com/expo/expo
- @expo/image-utils 0.11.6 — MIT — https://github.com/expo/expo
- @expo/inline-modules 0.1.8 — MIT — https://github.com/expo/expo
- @expo/json-file 11.0.1 — MIT — https://github.com/expo/expo
- @expo/json-file 11.0.1 — MIT — https://github.com/expo/expo
- @expo/json-file 11.2.1 — MIT — https://github.com/expo/expo
- @expo/local-build-cache-provider 57.0.9 — MIT — https://github.com/expo/expo
- @expo/log-box 57.0.4 — MIT — https://github.com/expo/expo/tree/main/packages/@expo/log-box
- @expo/metro 56.0.2 — MIT — https://github.com/expo/expo-metro
- @expo/metro-config 57.0.13 — MIT — https://github.com/expo/expo
- @expo/metro-file-map 57.0.4 — MIT — https://github.com/expo/expo
- @expo/osascript 2.8.1 — MIT — https://github.com/expo/expo
- @expo/package-manager 1.14.2 — MIT — https://github.com/expo/expo
- @expo/plist 0.8.1 — MIT — https://github.com/expo/expo
- @expo/prebuild-config 57.0.19 — MIT — https://github.com/expo/expo
- @expo/require-utils 57.0.6 — MIT — https://github.com/expo/expo
- @expo/router-server 57.0.14 — MIT — https://github.com/expo/expo
- @expo/schema-utils 57.0.2 — MIT — https://github.com/expo/expo
- @expo/sdk-runtime-versions 1.0.1 — MIT
- @expo/spawn-async 1.8.0 — MIT — https://github.com/expo/spawn-async
- @expo/sudo-prompt 9.3.2 — MIT — https://github.com/expo/sudo-prompt
- @expo/vector-icons 15.1.1 — MIT — https://github.com/expo/vector-icons
- @expo/ws-tunnel 2.0.1 — MIT
- @expo/xcpretty 4.4.7 — MIT — https://github.com/expo/expo
- @isaacs/ttlcache 1.4.1 — ISC — https://github.com/isaacs/ttlcache
- @jest/schemas 29.6.3 — MIT — https://github.com/jestjs/jest
- @jest/types 29.6.3 — MIT — https://github.com/jestjs/jest
- @jridgewell/gen-mapping 0.3.13 — MIT — https://github.com/jridgewell/sourcemaps
- @jridgewell/remapping 2.3.5 — MIT — https://github.com/jridgewell/sourcemaps
- @jridgewell/resolve-uri 3.1.2 — MIT — https://github.com/jridgewell/resolve-uri
- @jridgewell/source-map 0.3.11 — MIT — https://github.com/jridgewell/sourcemaps
- @jridgewell/sourcemap-codec 1.6.0 — MIT — https://github.com/jridgewell/sourcemaps
- @jridgewell/trace-mapping 0.3.31 — MIT — https://github.com/jridgewell/sourcemaps
- @react-native-async-storage/async-storage 2.2.0 — MIT — https://github.com/react-native-async-storage/async-storage
- @react-native/assets-registry 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/babel-plugin-codegen 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/codegen 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/community-cli-plugin 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/debugger-frontend 0.86.3 — BSD-3-Clause — https://github.com/react/react-native
- @react-native/debugger-shell 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/dev-middleware 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/gradle-plugin 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/js-polyfills 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/normalize-colors 0.74.89 — MIT — https://github.com/facebook/react-native
- @react-native/normalize-colors 0.86.3 — MIT — https://github.com/react/react-native
- @react-native/virtualized-lists 0.86.3 — MIT — https://github.com/react/react-native
- @sinclair/typebox 0.27.12 — MIT — https://github.com/sinclairzx81/sinclair-typebox
- @types/istanbul-lib-coverage 2.0.6 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @types/istanbul-lib-report 3.0.3 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @types/istanbul-reports 3.0.4 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @types/node 26.6.5 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @types/yargs 17.0.35 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @types/yargs-parser 21.0.3 — MIT — https://github.com/DefinitelyTyped/DefinitelyTyped
- @ungap/structured-clone 1.4.0 — ISC — https://github.com/ungap/structured-clone
- @xmldom/xmldom 0.8.15 — MIT — https://github.com/xmldom/xmldom
- @xmldom/xmldom 0.9.12 — MIT — https://github.com/xmldom/xmldom
- abort-controller 3.0.0 — MIT — https://github.com/mysticatea/abort-controller
- accepts 1.3.8 — MIT — https://github.com/jshttp/accepts
- accepts 2.0.0 — MIT — https://github.com/jshttp/accepts
- acorn 8.19.0 — MIT — https://github.com/acornjs/acorn
- agent-base 7.1.4 — MIT — https://github.com/TooTallNate/proxy-agents
- agent-cli-detector 0.1.7 — MIT — https://github.com/expo/agent-cli-detector
- anser 1.4.10 — MIT — https://github.com/IonicaBizau/anser
- ansi-escapes 4.3.2 — MIT — https://github.com/sindresorhus/ansi-escapes
- ansi-regex 4.1.1 — MIT — https://github.com/chalk/ansi-regex
- ansi-regex 5.0.1 — MIT — https://github.com/chalk/ansi-regex
- ansi-styles 3.2.1 — MIT — https://github.com/chalk/ansi-styles
- ansi-styles 3.2.1 — MIT — https://github.com/chalk/ansi-styles
- ansi-styles 4.3.0 — MIT — https://github.com/chalk/ansi-styles
- ansi-styles 5.2.0 — MIT — https://github.com/chalk/ansi-styles
- arg 5.0.2 — MIT — https://github.com/vercel/arg
- argparse 2.0.1 — Python-2.0 — https://github.com/nodeca/argparse
- asap 2.0.6 — MIT — https://github.com/kriskowal/asap
- babel-plugin-polyfill-corejs2 0.4.17 — MIT — https://github.com/babel/babel-polyfills
- babel-plugin-polyfill-corejs3 0.13.0 — MIT — https://github.com/babel/babel-polyfills
- babel-plugin-polyfill-regenerator 0.6.8 — MIT — https://github.com/babel/babel-polyfills
- babel-plugin-react-compiler 1.0.0 — MIT — https://github.com/facebook/react
- babel-plugin-react-native-web 0.21.4 — MIT — https://github.com/necolas/react-native-web
- babel-plugin-syntax-hermes-parser 0.36.0 — MIT — https://github.com/facebook/hermes
- babel-plugin-syntax-hermes-parser 0.36.1 — MIT — https://github.com/facebook/hermes
- babel-plugin-transform-flow-enums 0.0.2 — MIT — https://github.com/facebook/flow
- babel-preset-expo 57.0.16 — MIT — https://github.com/expo/expo
- balanced-match 4.0.4 — MIT — https://github.com/juliangruber/balanced-match
- base64-js 1.5.1 — MIT — https://github.com/beatgammit/base64-js
- baseline-browser-mapping 2.11.34 — Apache-2.0 — https://github.com/web-platform-dx/baseline-browser-mapping
- big-integer 1.6.52 — Unlicense — https://github.com/peterolson/BigInteger.js
- bplist-creator 0.1.0 — MIT — https://github.com/nearinfinity/node-bplist-creator
- bplist-parser 0.3.1 — MIT — https://github.com/nearinfinity/node-bplist-parser
- brace-expansion 5.0.12 — MIT — https://github.com/juliangruber/brace-expansion
- braces 3.0.3 — MIT — https://github.com/micromatch/braces
- browserslist 4.29.5 — MIT — https://github.com/browserslist/browserslist
- bser 2.1.2 — MIT — https://github.com/facebook/watchman
- buffer-from 1.1.2 — MIT — https://github.com/LinusU/buffer-from
- bytes 3.1.2 — MIT — https://github.com/visionmedia/bytes.js
- camelcase 6.3.0 — MIT — https://github.com/sindresorhus/camelcase
- caniuse-lite 1.0.30001819 — CC-BY-4.0 — https://github.com/browserslist/caniuse-lite
- chalk 2.4.2 — MIT — https://github.com/chalk/chalk
- chalk 2.4.2 — MIT — https://github.com/chalk/chalk
- chalk 4.1.2 — MIT — https://github.com/chalk/chalk
- chrome-launcher 0.15.2 — Apache-2.0 — https://github.com/GoogleChrome/chrome-launcher/
- chromium-edge-launcher 0.3.0 — Apache-2.0 — https://github.com/cezaraugusto/chromium-edge-launcher/
- ci-info 2.0.0 — MIT — https://github.com/watson/ci-info
- ci-info 3.9.0 — MIT — https://github.com/watson/ci-info
- ci-info 3.9.0 — MIT — https://github.com/watson/ci-info
- cli-cursor 2.1.0 — MIT — https://github.com/sindresorhus/cli-cursor
- cli-spinners 2.9.2 — MIT — https://github.com/sindresorhus/cli-spinners
- cliui 8.0.1 — ISC — https://github.com/yargs/cliui
- clone 1.0.4 — MIT — https://github.com/pvorb/node-clone
- color-convert 1.9.3 — MIT — https://github.com/Qix-/color-convert
- color-convert 1.9.3 — MIT — https://github.com/Qix-/color-convert
- color-convert 2.0.1 — MIT — https://github.com/Qix-/color-convert
- color-name 1.1.3 — MIT — https://github.com/dfcreative/color-name
- color-name 1.1.3 — MIT — https://github.com/dfcreative/color-name
- color-name 1.1.4 — MIT — https://github.com/colorjs/color-name
- commander 12.1.0 — MIT — https://github.com/tj/commander.js
- commander 2.20.3 — MIT — https://github.com/tj/commander.js
- commander 7.2.0 — MIT — https://github.com/tj/commander.js
- compressible 2.0.18 — MIT — https://github.com/jshttp/compressible
- compression 1.8.2 — MIT — https://github.com/expressjs/compression
- connect 3.7.0 — MIT — https://github.com/senchalabs/connect
- content-type 2.1.0 — MIT — https://github.com/jshttp/content-type
- convert-source-map 2.0.0 — MIT — https://github.com/thlorenz/convert-source-map
- core-js-compat 3.51.0 — MIT — https://github.com/zloirock/core-js
- cross-fetch 3.2.0 — MIT — https://github.com/lquixada/cross-fetch
- cross-spawn 7.0.6 — MIT — https://github.com/moxystudio/node-cross-spawn
- css-in-js-utils 3.1.0 — MIT — https://github.com/robinweser/css-in-js-utils
- debug 2.6.9 — MIT — https://github.com/visionmedia/debug
- debug 2.6.9 — MIT — https://github.com/visionmedia/debug
- debug 2.6.9 — MIT — https://github.com/visionmedia/debug
- debug 2.6.9 — MIT — https://github.com/visionmedia/debug
- debug 2.6.9 — MIT — https://github.com/visionmedia/debug
- debug 3.2.7 — MIT — https://github.com/visionmedia/debug
- debug 4.4.3 — MIT — https://github.com/debug-js/debug
- deepmerge 4.3.1 — MIT — https://github.com/TehShrike/deepmerge
- defaults 1.0.4 — MIT — https://github.com/sindresorhus/node-defaults
- depd 2.0.0 — MIT — https://github.com/dougwilson/nodejs-depd
- destroy 1.2.0 — MIT — https://github.com/stream-utils/destroy
- detect-libc 2.1.2 — Apache-2.0 — https://github.com/lovell/detect-libc
- dnssd-advertise 1.1.6 — MIT — https://github.com/kitten/dnssd-advertise
- ee-first 1.1.1 — MIT — https://github.com/jonathanong/ee-first
- electron-to-chromium 1.5.467 — ISC — https://github.com/Kilian/electron-to-chromium
- emoji-regex 8.0.0 — MIT — https://github.com/mathiasbynens/emoji-regex
- encodeurl 1.0.2 — MIT — https://github.com/pillarjs/encodeurl
- encodeurl 2.0.0 — MIT — https://github.com/pillarjs/encodeurl
- encodeurl 2.0.0 — MIT — https://github.com/pillarjs/encodeurl
- error-stack-parser 2.1.4 — MIT — https://github.com/stacktracejs/error-stack-parser
- es-errors 1.3.0 — MIT — https://github.com/ljharb/es-errors
- escalade 3.2.0 — MIT — https://github.com/lukeed/escalade
- escape-html 1.0.3 — MIT — https://github.com/component/escape-html
- escape-string-regexp 1.0.5 — MIT — https://github.com/sindresorhus/escape-string-regexp
- escape-string-regexp 1.0.5 — MIT — https://github.com/sindresorhus/escape-string-regexp
- escape-string-regexp 4.0.0 — MIT — https://github.com/sindresorhus/escape-string-regexp
- etag 1.8.1 — MIT — https://github.com/jshttp/etag
- event-target-shim 5.0.1 — MIT — https://github.com/mysticatea/event-target-shim
- expo 57.0.31 — MIT — https://github.com/expo/expo
- expo-asset 57.0.20 — MIT — https://github.com/expo/expo
- expo-build-properties 57.0.22 — MIT — https://github.com/expo/expo
- expo-constants 57.0.22 — MIT — https://github.com/expo/expo
- expo-file-system 57.0.7 — MIT — https://github.com/expo/expo
- expo-font 57.0.4 — MIT — https://github.com/expo/expo
- expo-font 58.0.10 — MIT — https://github.com/expo/expo
- expo-keep-awake 57.0.2 — MIT — https://github.com/expo/expo
- expo-modules-autolinking 57.0.16 — MIT — https://github.com/expo/expo
- expo-modules-core 57.0.24 — MIT — https://github.com/expo/expo
- expo-modules-jsi 57.1.3 — MIT — https://github.com/expo/expo
- expo-network 57.0.3 — MIT — https://github.com/expo/expo
- expo-secure-store 57.0.4 — MIT — https://github.com/expo/expo
- expo-server 57.0.3 — MIT — https://github.com/expo/expo
- expo-splash-screen 57.0.10 — MIT — https://github.com/expo/expo
- expo-status-bar 57.0.1 — MIT — https://github.com/expo/expo
- expo-system-ui 57.0.4 — MIT — https://github.com/expo/expo
- exponential-backoff 3.1.3 — Apache-2.0 — https://github.com/coveooss/exponential-backoff
- fb-dotslash 0.5.8 — (MIT OR Apache-2.0) — https://github.com/facebook/dotslash
- fb-watchman 2.0.4 — MIT — https://github.com/facebook/watchman
- fbjs 3.0.5 — MIT — https://github.com/facebook/fbjs
- fbjs-css-vars 1.0.2 — MIT — https://github.com/facebook/fbjs
- fdir 6.5.0 — MIT — https://github.com/thecodrr/fdir
- fetch-nodeshim 0.4.10 — MIT — https://github.com/kitten/fetch-nodeshim
- fill-range 7.1.1 — MIT — https://github.com/jonschlinkert/fill-range
- finalhandler 1.1.2 — MIT — https://github.com/pillarjs/finalhandler
- flow-enums-runtime 0.0.6 — MIT — https://github.com/facebook/flow
- fontfaceobserver 2.3.0 — BSD-2-Clause — https://github.com/bramstein/fontfaceobserver
- fresh 0.5.2 — MIT — https://github.com/jshttp/fresh
- function-bind 1.1.2 — MIT — https://github.com/Raynos/function-bind
- gensync 1.0.0-beta.2 — MIT — https://github.com/loganfsmyth/gensync
- get-caller-file 2.0.5 — ISC — https://github.com/stefanpenner/get-caller-file
- getenv 2.0.0 — MIT — https://github.com/ctavan/node-getenv
- glob 13.0.6 — BlueOak-1.0.0 — https://github.com/isaacs/node-glob
- graceful-fs 4.2.11 — ISC — https://github.com/isaacs/node-graceful-fs
- has-flag 3.0.0 — MIT — https://github.com/sindresorhus/has-flag
- has-flag 3.0.0 — MIT — https://github.com/sindresorhus/has-flag
- has-flag 4.0.0 — MIT — https://github.com/sindresorhus/has-flag
- hasown 2.0.4 — MIT — https://github.com/inspect-js/hasOwn
- Hermes (JavaScript 엔진 — react-native 에 포함) — MIT — https://github.com/facebook/hermes
- hermes-compiler 250829098.0.17 — MIT — https://github.com/facebook/hermes
- hermes-estree 0.35.0 — MIT — https://github.com/facebook/hermes
- hermes-estree 0.35.0 — MIT — https://github.com/facebook/hermes
- hermes-estree 0.36.0 — MIT — https://github.com/facebook/hermes
- hermes-estree 0.36.0 — MIT — https://github.com/facebook/hermes
- hermes-estree 0.36.1 — MIT — https://github.com/facebook/hermes
- hermes-parser 0.35.0 — MIT — https://github.com/facebook/hermes
- hermes-parser 0.35.0 — MIT — https://github.com/facebook/hermes
- hermes-parser 0.36.0 — MIT — https://github.com/facebook/hermes
- hermes-parser 0.36.0 — MIT — https://github.com/facebook/hermes
- hermes-parser 0.36.1 — MIT — https://github.com/facebook/hermes
- hosted-git-info 7.0.2 — ISC — https://github.com/npm/hosted-git-info
- http-errors 2.0.1 — MIT — https://github.com/jshttp/http-errors
- https-proxy-agent 7.0.6 — MIT — https://github.com/TooTallNate/proxy-agents
- hyphenate-style-name 1.1.0 — BSD-3-Clause — https://github.com/rexxars/hyphenate-style-name
- ignore 5.3.2 — MIT — https://github.com/kaelzhang/node-ignore
- inherits 2.0.4 — ISC — https://github.com/isaacs/inherits
- inline-style-prefixer 7.0.1 — MIT — https://github.com/robinweser/inline-style-prefixer
- invariant 2.2.4 — MIT — https://github.com/zertosh/invariant
- Ionicons (아이콘 글꼴 — @expo/vector-icons 에 포함) — MIT — https://github.com/ionic-team/ionicons
- is-core-module 2.17.0 — MIT — https://github.com/inspect-js/is-core-module
- is-docker 2.2.1 — MIT — https://github.com/sindresorhus/is-docker
- is-fullwidth-code-point 3.0.0 — MIT — https://github.com/sindresorhus/is-fullwidth-code-point
- is-number 7.0.0 — MIT — https://github.com/jonschlinkert/is-number
- is-plain-obj 2.1.0 — MIT — https://github.com/sindresorhus/is-plain-obj
- is-wsl 2.2.0 — MIT — https://github.com/sindresorhus/is-wsl
- isexe 2.0.0 — ISC — https://github.com/isaacs/isexe
- jest-get-type 29.6.3 — MIT — https://github.com/jestjs/jest
- jest-util 29.7.0 — MIT — https://github.com/jestjs/jest
- jest-validate 29.7.0 — MIT — https://github.com/jestjs/jest
- jest-worker 29.7.0 — MIT — https://github.com/jestjs/jest
- jimp-compact 0.16.1 — MIT — https://github.com/nuxt-community/jimp-compact
- js-tokens 4.0.0 — MIT — https://github.com/lydell/js-tokens
- js-yaml 4.3.2 — MIT — https://github.com/nodeca/js-yaml
- jsc-safe-url 0.2.4 — 0BSD — https://github.com/robhogan/jsc-safe-url
- jsesc 3.1.0 — MIT — https://github.com/mathiasbynens/jsesc
- json5 2.2.3 — MIT — https://github.com/json5/json5
- kleur 3.0.3 — MIT — https://github.com/lukeed/kleur
- lan-network 0.2.1 — MIT — https://github.com/kitten/lan-network
- leven 3.1.0 — MIT — https://github.com/sindresorhus/leven
- lighthouse-logger 1.4.2 — Apache-2.0
- lightningcss 1.33.0 — MPL-2.0 — https://github.com/parcel-bundler/lightningcss
- lightningcss-android-arm64 1.33.0 — MPL-2.0
- lightningcss-darwin-arm64 1.33.0 — MPL-2.0
- lightningcss-darwin-x64 1.33.0 — MPL-2.0
- lightningcss-freebsd-x64 1.33.0 — MPL-2.0
- lightningcss-linux-arm-gnueabihf 1.33.0 — MPL-2.0
- lightningcss-linux-arm64-gnu 1.33.0 — MPL-2.0
- lightningcss-linux-arm64-musl 1.33.0 — MPL-2.0
- lightningcss-linux-x64-gnu 1.33.0 — MPL-2.0
- lightningcss-linux-x64-musl 1.33.0 — MPL-2.0
- lightningcss-win32-arm64-msvc 1.33.0 — MPL-2.0
- lightningcss-win32-x64-msvc 1.33.0 — MPL-2.0 — https://github.com/parcel-bundler/lightningcss
- lodash.debounce 4.0.8 — MIT — https://github.com/lodash/lodash
- lodash.throttle 4.1.1 — MIT — https://github.com/lodash/lodash
- log-symbols 2.2.0 — MIT — https://github.com/sindresorhus/log-symbols
- loose-envify 1.4.0 — MIT — https://github.com/zertosh/loose-envify
- lru-cache 10.4.3 — ISC — https://github.com/isaacs/node-lru-cache
- lru-cache 11.5.3 — BlueOak-1.0.0 — https://github.com/isaacs/node-lru-cache
- lru-cache 5.1.1 — ISC — https://github.com/isaacs/node-lru-cache
- makeerror 1.0.12 — BSD-3-Clause — https://github.com/daaku/nodejs-makeerror
- marky 1.3.0 — Apache-2.0 — https://github.com/nolanlawson/marky
- memoize-one 5.2.1 — MIT — https://github.com/alexreardon/memoize-one
- memoize-one 6.0.0 — MIT — https://github.com/alexreardon/memoize-one
- merge-options 3.0.4 — MIT — https://github.com/schnittstabil/merge-options
- merge-stream 2.0.0 — MIT — https://github.com/grncdr/merge-stream
- metro 0.84.5 — MIT — https://github.com/react/metro
- metro-babel-transformer 0.84.5 — MIT — https://github.com/react/metro
- metro-cache 0.84.5 — MIT — https://github.com/react/metro
- metro-cache-key 0.84.5 — MIT — https://github.com/react/metro
- metro-config 0.84.5 — MIT — https://github.com/react/metro
- metro-core 0.84.5 — MIT — https://github.com/react/metro
- metro-file-map 0.84.5 — MIT — https://github.com/react/metro
- metro-minify-terser 0.84.5 — MIT — https://github.com/react/metro
- metro-resolver 0.84.5 — MIT — https://github.com/react/metro
- metro-runtime 0.84.5 — MIT — https://github.com/react/metro
- metro-source-map 0.84.5 — MIT — https://github.com/react/metro
- metro-symbolicate 0.84.5 — MIT — https://github.com/react/metro
- metro-transform-plugins 0.84.5 — MIT — https://github.com/react/metro
- metro-transform-worker 0.84.5 — MIT — https://github.com/react/metro
- micromatch 4.0.8 — MIT — https://github.com/micromatch/micromatch
- mime 1.6.0 — MIT — https://github.com/broofa/node-mime
- mime-db 1.52.0 — MIT — https://github.com/jshttp/mime-db
- mime-db 1.54.0 — MIT — https://github.com/jshttp/mime-db
- mime-types 2.1.35 — MIT — https://github.com/jshttp/mime-types
- mime-types 3.0.2 — MIT — https://github.com/jshttp/mime-types
- mimic-fn 1.2.0 — MIT — https://github.com/sindresorhus/mimic-fn
- minimatch 10.2.6 — BlueOak-1.0.0 — https://github.com/isaacs/minimatch
- minipass 7.1.3 — BlueOak-1.0.0 — https://github.com/isaacs/minipass
- mkdirp 1.0.4 — MIT — https://github.com/isaacs/node-mkdirp
- ms 2.0.0 — MIT — https://github.com/zeit/ms
- ms 2.0.0 — MIT — https://github.com/zeit/ms
- ms 2.0.0 — MIT — https://github.com/zeit/ms
- ms 2.0.0 — MIT — https://github.com/zeit/ms
- ms 2.0.0 — MIT — https://github.com/zeit/ms
- ms 2.1.3 — MIT — https://github.com/vercel/ms
- multitars 1.0.2 — MIT — https://github.com/expo/multitars
- nanoid 3.3.20 — MIT — https://github.com/ai/nanoid
- negotiator 0.6.3 — MIT — https://github.com/jshttp/negotiator
- negotiator 0.6.4 — MIT — https://github.com/jshttp/negotiator
- negotiator 1.1.0 — MIT — https://github.com/jshttp/negotiator
- node-fetch 2.7.0 — MIT — https://github.com/bitinn/node-fetch
- node-forge 1.4.2 — (BSD-3-Clause OR GPL-2.0) — https://github.com/digitalbazaar/forge
- node-int64 0.4.0 — MIT — https://github.com/broofa/node-int64
- node-releases 2.0.60 — MIT — https://github.com/chicoxyzzy/node-releases
- npm-package-arg 11.0.3 — ISC — https://github.com/npm/npm-package-arg
- nullthrows 1.1.1 — MIT — https://github.com/zertosh/nullthrows
- ob1 0.84.5 — MIT — https://github.com/react/metro
- object-assign 4.1.1 — MIT — https://github.com/sindresorhus/object-assign
- on-finished 2.3.0 — MIT — https://github.com/jshttp/on-finished
- on-finished 2.4.2 — MIT — https://github.com/jshttp/on-finished
- on-headers 1.1.0 — MIT — https://github.com/jshttp/on-headers
- onetime 2.0.1 — MIT — https://github.com/sindresorhus/onetime
- open 7.4.2 — MIT — https://github.com/sindresorhus/open
- ora 3.4.0 — MIT — https://github.com/sindresorhus/ora
- parse-png 2.1.0 — MIT — https://github.com/kevva/parse-png
- parseurl 1.3.3 — MIT — https://github.com/pillarjs/parseurl
- path-key 3.1.1 — MIT — https://github.com/sindresorhus/path-key
- path-parse 1.0.7 — MIT — https://github.com/jbgutierrez/path-parse
- path-scurry 2.0.2 — BlueOak-1.0.0 — https://github.com/isaacs/path-scurry
- picocolors 1.1.1 — ISC — https://github.com/alexeyraspopov/picocolors
- picomatch 2.3.2 — MIT — https://github.com/micromatch/picomatch
- picomatch 2.3.2 — MIT — https://github.com/micromatch/picomatch
- picomatch 4.0.7 — MIT — https://github.com/micromatch/picomatch
- plist 3.1.1 — MIT — https://github.com/TooTallNate/node-plist
- pngjs 3.4.0 — MIT — https://github.com/lukeapage/pngjs2
- postcss 8.5.32 — MIT — https://github.com/postcss/postcss
- postcss-value-parser 4.2.0 — MIT — https://github.com/TrySound/postcss-value-parser
- pretty-format 29.7.0 — MIT — https://github.com/jestjs/jest
- proc-log 4.2.0 — ISC — https://github.com/npm/proc-log
- progress 2.0.3 — MIT — https://github.com/visionmedia/node-progress
- promise 7.3.1 — MIT — https://github.com/then/promise
- promise 8.3.0 — MIT — https://github.com/then/promise
- prompts 2.4.2 — MIT — https://github.com/terkelg/prompts
- range-parser 1.2.1 — MIT — https://github.com/jshttp/range-parser
- react 19.2.3 — MIT — https://github.com/facebook/react
- react-devtools-core 6.1.5 — MIT — https://github.com/facebook/react
- react-dom 19.2.3 — MIT — https://github.com/facebook/react
- react-is 18.3.1 — MIT — https://github.com/facebook/react
- react-native 0.86.3 — MIT — https://github.com/react/react-native
- react-native-safe-area-context 5.7.0 — MIT — https://github.com/AppAndFlow/react-native-safe-area-context
- react-native-url-polyfill 4.0.0 — MIT — https://github.com/charpeni/react-native-url-polyfill
- react-native-web 0.21.4 — MIT — https://github.com/necolas/react-native-web
- react-refresh 0.14.2 — MIT — https://github.com/facebook/react
- regenerate 1.5.0 — MIT — https://github.com/mathiasbynens/regenerate
- regenerate-unicode-properties 10.3.0 — MIT — https://github.com/mathiasbynens/regenerate-unicode-properties
- regenerator-runtime 0.13.11 — MIT — https://github.com/facebook/regenerator/tree/main/packages/runtime
- regexpu-core 6.5.3 — MIT — https://github.com/mathiasbynens/regexpu-core
- regjsgen 0.8.0 — MIT — https://github.com/bnjmnt4n/regjsgen
- regjsparser 0.13.4 — BSD-2-Clause — https://github.com/jviereck/regjsparser
- require-directory 2.1.1 — MIT — https://github.com/troygoode/node-require-directory
- resolve 1.22.13 — MIT — ssh://github.com/browserify/resolve
- resolve-from 5.0.0 — MIT — https://github.com/sindresorhus/resolve-from
- resolve-workspace-root 2.0.1 — MIT — https://github.com/byCedric/resolve-workspace-root
- restore-cursor 2.0.0 — MIT — https://github.com/sindresorhus/restore-cursor
- safe-buffer 5.2.1 — MIT — https://github.com/feross/safe-buffer
- sandbox-cli-detector 0.2.0 — MIT — https://github.com/davidmokos/sandbox-cli-detector
- sax 1.6.1 — BlueOak-1.0.0 — https://github.com/isaacs/sax-js
- scheduler 0.27.0 — MIT — https://github.com/facebook/react
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 6.3.1 — ISC — https://github.com/npm/node-semver
- semver 7.8.5 — ISC — https://github.com/npm/node-semver
- send 0.19.2 — MIT — https://github.com/pillarjs/send
- serialize-error 2.1.0 — MIT — https://github.com/sindresorhus/serialize-error
- serve-static 1.16.3 — MIT — https://github.com/expressjs/serve-static
- setimmediate 1.0.5 — MIT — https://github.com/YuzuJS/setImmediate
- setprototypeof 1.2.0 — ISC — https://github.com/wesleytodd/setprototypeof
- shebang-command 2.0.0 — MIT — https://github.com/kevva/shebang-command
- shebang-regex 3.0.0 — MIT — https://github.com/sindresorhus/shebang-regex
- shell-quote 1.12.0 — MIT — http://github.com/ljharb/shell-quote
- signal-exit 3.0.7 — ISC — https://github.com/tapjs/signal-exit
- simple-plist 1.3.1 — MIT — https://github.com/wollardj/simple-plist
- sisteransi 1.0.5 — MIT — https://github.com/terkelg/sisteransi
- slugify 1.6.9 — MIT — https://github.com/simov/slugify
- source-map 0.5.7 — BSD-3-Clause — http://github.com/mozilla/source-map
- source-map 0.6.1 — BSD-3-Clause — http://github.com/mozilla/source-map
- source-map-js 1.2.2 — BSD-3-Clause — https://github.com/7rulnik/source-map-js
- source-map-support 0.5.21 — MIT — https://github.com/evanw/node-source-map-support
- stackframe 1.3.4 — MIT — https://github.com/stacktracejs/stackframe
- stacktrace-parser 0.1.11 — MIT — https://github.com/errwischt/stacktrace-parser
- statuses 1.5.0 — MIT — https://github.com/jshttp/statuses
- statuses 2.0.2 — MIT — https://github.com/jshttp/statuses
- statuses 2.0.2 — MIT — https://github.com/jshttp/statuses
- stream-buffers 2.2.0 — Unlicense — https://github.com/samcday/node-stream-buffer
- string-width 4.2.3 — MIT — https://github.com/sindresorhus/string-width
- strip-ansi 5.2.0 — MIT — https://github.com/chalk/strip-ansi
- strip-ansi 6.0.1 — MIT — https://github.com/chalk/strip-ansi
- structured-headers 0.4.1 — MIT — https://github.com/evert/structured-header
- styleq 0.1.3 — MIT — https://github.com/necolas/styleq
- supports-color 5.5.0 — MIT — https://github.com/chalk/supports-color
- supports-color 5.5.0 — MIT — https://github.com/chalk/supports-color
- supports-color 7.2.0 — MIT — https://github.com/chalk/supports-color
- supports-color 8.1.1 — MIT — https://github.com/chalk/supports-color
- supports-hyperlinks 2.3.0 — MIT — https://github.com/jamestalmage/supports-hyperlinks
- supports-preserve-symlinks-flag 1.0.0 — MIT — https://github.com/inspect-js/node-supports-preserve-symlinks-flag
- terminal-link 2.1.1 — MIT — https://github.com/sindresorhus/terminal-link
- terser 5.51.2 — BSD-2-Clause — https://github.com/terser/terser
- throat 5.0.0 — MIT — https://github.com/ForbesLindesay/throat
- tinyglobby 0.2.17 — MIT — https://github.com/SuperchupuDev/tinyglobby
- tmpl 1.0.5 — BSD-3-Clause — https://github.com/daaku/nodejs-tmpl
- to-regex-range 5.0.1 — MIT — https://github.com/micromatch/to-regex-range
- toidentifier 1.0.1 — MIT — https://github.com/component/toidentifier
- toqr 0.1.1 — MIT — https://github.com/kitten/toqr
- tr46 0.0.3 — MIT — https://github.com/Sebmaster/tr46.js
- type-fest 0.21.3 — (MIT OR CC0-1.0) — https://github.com/sindresorhus/type-fest
- type-fest 0.7.1 — (MIT OR CC0-1.0) — https://github.com/sindresorhus/type-fest
- ua-parser-js 1.0.41 — MIT — https://github.com/faisalman/ua-parser-js
- undici-types 8.9.0 — MIT — https://github.com/nodejs/undici
- unicode-canonical-property-names-ecmascript 2.0.1 — MIT — https://github.com/mathiasbynens/unicode-canonical-property-names-ecmascript
- unicode-match-property-ecmascript 2.0.0 — MIT — https://github.com/mathiasbynens/unicode-match-property-ecmascript
- unicode-match-property-value-ecmascript 2.2.1 — MIT — https://github.com/mathiasbynens/unicode-match-property-value-ecmascript
- unicode-property-aliases-ecmascript 2.2.0 — MIT — https://github.com/mathiasbynens/unicode-property-aliases-ecmascript
- unpipe 1.0.0 — MIT — https://github.com/stream-utils/unpipe
- update-browserslist-db 1.3.4 — MIT — https://github.com/browserslist/update-db
- utils-merge 1.0.1 — MIT — https://github.com/jaredhanson/utils-merge
- validate-npm-package-name 5.0.1 — ISC — https://github.com/npm/validate-npm-package-name
- vary 1.1.2 — MIT — https://github.com/jshttp/vary
- vlq 1.0.1 — MIT — https://github.com/Rich-Harris/vlq
- walker 1.0.8 — Apache-2.0 — https://github.com/daaku/nodejs-walker
- wcwidth 1.0.1 — MIT — https://github.com/timoxley/wcwidth
- webidl-conversions 3.0.1 — BSD-2-Clause — https://github.com/jsdom/webidl-conversions
- whatwg-fetch 3.6.20 — MIT — https://github.com/github/fetch
- whatwg-url 5.0.0 — MIT — https://github.com/jsdom/whatwg-url
- whatwg-url-minimum 0.1.2 — MIT — https://github.com/kitten/whatwg-url-minimum
- which 2.0.2 — ISC — https://github.com/isaacs/node-which
- wrap-ansi 7.0.0 — MIT — https://github.com/chalk/wrap-ansi
- ws 7.5.13 — MIT — https://github.com/websockets/ws
- ws 8.22.0 — MIT — https://github.com/websockets/ws
- xcode 4.0.0 — Apache-2.0 — github:apache/cordova-node-xcode
- xml2js 0.6.0 — MIT — https://github.com/Leonidas-from-XIV/node-xml2js
- xmlbuilder 11.0.1 — MIT — https://github.com/oozcitak/xmlbuilder-js
- xmlbuilder 15.1.1 — MIT — https://github.com/oozcitak/xmlbuilder-js
- y18n 5.0.8 — ISC — https://github.com/yargs/y18n
- yallist 3.1.1 — ISC — https://github.com/isaacs/yallist
- yaml 2.9.1 — ISC — github:eemeli/yaml
- yargs 17.7.3 — MIT — https://github.com/yargs/yargs
- yargs-parser 21.1.1 — ISC — https://github.com/yargs/yargs-parser
- zod 3.25.76 — MIT — https://github.com/colinhacks/zod

라이선스 전문
------------

========================================================================
@babel/code-frame 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/compat-data 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/core 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/generator 7.29.8 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-annotate-as-pure 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-compilation-targets 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-create-class-features-plugin 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-create-regexp-features-plugin 7.29.10 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-define-polyfill-provider 0.6.8 (MIT) — https://github.com/babel/babel-polyfills
  Copyright (c) 2014-present Nicolò Ribaudo and other contributors
@babel/helper-globals 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-member-expression-to-functions 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-module-imports 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-module-transforms 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-optimise-call-expression 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-plugin-utils 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-remap-async-to-generator 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-replace-supers 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-skip-transparent-expression-wrappers 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-string-parser 7.29.11 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-validator-identifier 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-validator-option 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helper-wrap-function 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/helpers 7.29.10 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
  Copyright (c) 2014-present, Facebook, Inc. (ONLY ./src/helpers/regenerator* files)
@babel/plugin-proposal-decorators 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-proposal-export-default-from 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-decorators 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-dynamic-import 7.8.3 (MIT) — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-dynamic-import
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-export-default-from 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-flow 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-jsx 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-nullish-coalescing-operator 7.8.3 (MIT) — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-nullish-coalescing-operator
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-optional-chaining 7.8.3 (MIT) — https://github.com/babel/babel/tree/master/packages/babel-plugin-syntax-optional-chaining
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-syntax-typescript 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-async-generator-functions 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-async-to-generator 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-block-scoping 7.29.11 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-class-properties 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-class-static-block 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-classes 7.29.11 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-destructuring 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-export-namespace-from 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-flow-strip-types 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-for-of 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-logical-assignment-operators 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-modules-commonjs 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-named-capturing-groups-regex 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-nullish-coalescing-operator 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-object-rest-spread 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-optional-catch-binding 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-optional-chaining 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-parameters 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-private-methods 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-private-property-in-object 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-react-display-name 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-react-jsx 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-react-jsx-development 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-react-pure-annotations 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-runtime 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-typescript 7.29.9 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/plugin-transform-unicode-regex 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/preset-typescript 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/runtime 7.29.10 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/template 7.29.7 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/traverse 7.29.10 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@babel/types 7.29.11 (MIT) — https://github.com/babel/babel
  Copyright (c) 2014-present Sebastian McKenzie and other contributors
@expo/metro 56.0.2 (MIT) — https://github.com/expo/expo-metro
  Copyright (c) Meta Platforms, Inc. and affiliates.
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@jest/schemas 29.6.3 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
@jest/types 29.6.3 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
@react-native-async-storage/async-storage 2.2.0 (MIT) — https://github.com/react-native-async-storage/async-storage
  Copyright (c) 2015-present, Facebook, Inc.
abort-controller 3.0.0 (MIT) — https://github.com/mysticatea/abort-controller
  Copyright (c) 2017 Toru Nagashima
acorn 8.19.0 (MIT) — https://github.com/acornjs/acorn
  Copyright (C) 2012-2022 by various contributors (see AUTHORS)
agent-cli-detector 0.1.7 (MIT) — https://github.com/expo/agent-cli-detector
  Copyright (c) 2026 David Mokos
ansi-escapes 4.3.2 (MIT) — https://github.com/sindresorhus/ansi-escapes
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
ansi-regex 4.1.1 (MIT) — https://github.com/chalk/ansi-regex
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ansi-regex 5.0.1 (MIT) — https://github.com/chalk/ansi-regex
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ansi-styles 3.2.1 (MIT) — https://github.com/chalk/ansi-styles
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ansi-styles 3.2.1 (MIT) — https://github.com/chalk/ansi-styles
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ansi-styles 4.3.0 (MIT) — https://github.com/chalk/ansi-styles
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ansi-styles 5.2.0 (MIT) — https://github.com/chalk/ansi-styles
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
babel-plugin-polyfill-corejs2 0.4.17 (MIT) — https://github.com/babel/babel-polyfills
  Copyright (c) 2014-present Nicolò Ribaudo and other contributors
babel-plugin-polyfill-corejs3 0.13.0 (MIT) — https://github.com/babel/babel-polyfills
  Copyright (c) 2014-present Nicolò Ribaudo and other contributors
babel-plugin-polyfill-regenerator 0.6.8 (MIT) — https://github.com/babel/babel-polyfills
  Copyright (c) 2014-present Nicolò Ribaudo and other contributors
babel-plugin-react-native-web 0.21.4 (MIT) — https://github.com/necolas/react-native-web
  Copyright (c) Nicolas Gallagher.
babel-plugin-syntax-hermes-parser 0.36.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
babel-plugin-syntax-hermes-parser 0.36.1 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
babel-plugin-transform-flow-enums 0.0.2 (MIT) — https://github.com/facebook/flow
  Copyright (c) Facebook, Inc. and its affiliates.
bser 2.1.2 (MIT) — https://github.com/facebook/watchman
  Copyright (c) Meta Platforms, Inc. and its affiliates.
buffer-from 1.1.2 (MIT) — https://github.com/LinusU/buffer-from
  Copyright (c) 2016, 2018 Linus Unnebäck
camelcase 6.3.0 (MIT) — https://github.com/sindresorhus/camelcase
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
chalk 2.4.2 (MIT) — https://github.com/chalk/chalk
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
chalk 2.4.2 (MIT) — https://github.com/chalk/chalk
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
chalk 4.1.2 (MIT) — https://github.com/chalk/chalk
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
cli-spinners 2.9.2 (MIT) — https://github.com/sindresorhus/cli-spinners
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
css-in-js-utils 3.1.0 (MIT) — https://github.com/robinweser/css-in-js-utils
  Copyright (c) 2017 Robin Frischmann
dnssd-advertise 1.1.6 (MIT) — https://github.com/kitten/dnssd-advertise
  Copyright (c) Phil Pluckthun,
  Copyright (c) 650 Industries, Inc. (aka Expo),
es-errors 1.3.0 (MIT) — https://github.com/ljharb/es-errors
  Copyright (c) 2024 Jordan Harband
escalade 3.2.0 (MIT) — https://github.com/lukeed/escalade
  Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
escape-string-regexp 4.0.0 (MIT) — https://github.com/sindresorhus/escape-string-regexp
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
fb-watchman 2.0.4 (MIT) — https://github.com/facebook/watchman
  Copyright (c) Meta Platforms, Inc. and its affiliates.
fbjs 3.0.5 (MIT) — https://github.com/facebook/fbjs
  Copyright (c) 2013-present, Facebook, Inc.
fbjs-css-vars 1.0.2 (MIT) — https://github.com/facebook/fbjs
  Copyright (c) 2013-present, Facebook, Inc.
fetch-nodeshim 0.4.10 (MIT) — https://github.com/kitten/fetch-nodeshim
  Copyright (c) Phil Pluckthun,
  Copyright (c) 650 Industries, Inc. (aka Expo),
  Copyright (c) 2016 - 2020 Node Fetch Team,
  Copyright (c) Remix Software Inc. 2020-2021,
  Copyright (c) Shopify Inc. 2022-2024
flow-enums-runtime 0.0.6 (MIT) — https://github.com/facebook/flow
  Copyright (c) Facebook, Inc. and its affiliates.
has-flag 3.0.0 (MIT) — https://github.com/sindresorhus/has-flag
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
has-flag 3.0.0 (MIT) — https://github.com/sindresorhus/has-flag
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
has-flag 4.0.0 (MIT) — https://github.com/sindresorhus/has-flag
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
hasown 2.0.4 (MIT) — https://github.com/inspect-js/hasOwn
  Copyright (c) Jordan Harband and contributors
Hermes (JavaScript 엔진 — react-native 에 포함) (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-estree 0.35.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-estree 0.35.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-estree 0.36.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-estree 0.36.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-estree 0.36.1 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-parser 0.35.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-parser 0.35.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-parser 0.36.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-parser 0.36.0 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
hermes-parser 0.36.1 (MIT) — https://github.com/facebook/hermes
  Copyright (c) Meta Platforms, Inc. and affiliates.
invariant 2.2.4 (MIT) — https://github.com/zertosh/invariant
  Copyright (c) 2013-present, Facebook, Inc.
Ionicons (아이콘 글꼴 — @expo/vector-icons 에 포함) (MIT) — https://github.com/ionic-team/ionicons
  Copyright (c) 2015-present Ionic (http://ionic.io/)
is-docker 2.2.1 (MIT) — https://github.com/sindresorhus/is-docker
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
is-fullwidth-code-point 3.0.0 (MIT) — https://github.com/sindresorhus/is-fullwidth-code-point
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
is-plain-obj 2.1.0 (MIT) — https://github.com/sindresorhus/is-plain-obj
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
is-wsl 2.2.0 (MIT) — https://github.com/sindresorhus/is-wsl
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
jest-get-type 29.6.3 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
jest-util 29.7.0 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
jest-validate 29.7.0 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
jest-worker 29.7.0 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
lan-network 0.2.1 (MIT) — https://github.com/kitten/lan-network
  Copyright (c) Phil Pluckthun,
leven 3.1.0 (MIT) — https://github.com/sindresorhus/leven
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
log-symbols 2.2.0 (MIT) — https://github.com/sindresorhus/log-symbols
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
memoize-one 5.2.1 (MIT) — https://github.com/alexreardon/memoize-one
  Copyright (c) 2019 Alexander Reardon
memoize-one 6.0.0 (MIT) — https://github.com/alexreardon/memoize-one
  Copyright (c) 2019 Alexander Reardon
mimic-fn 1.2.0 (MIT) — https://github.com/sindresorhus/mimic-fn
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
multitars 1.0.2 (MIT) — https://github.com/expo/multitars
  Copyright (c) Phil Pluckthun,
  Copyright (c) 650 Industries, Inc. (aka Expo),
open 7.4.2 (MIT) — https://github.com/sindresorhus/open
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
ora 3.4.0 (MIT) — https://github.com/sindresorhus/ora
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
parse-png 2.1.0 (MIT) — https://github.com/kevva/parse-png
  Copyright (c) Kevin Mårtensson <kevinmartensson@gmail.com> (github.com/kevva)
path-key 3.1.1 (MIT) — https://github.com/sindresorhus/path-key
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
pretty-format 29.7.0 (MIT) — https://github.com/jestjs/jest
  Copyright (c) Meta Platforms, Inc. and affiliates.
prompts 2.4.2 (MIT) — https://github.com/terkelg/prompts
  Copyright (c) 2018 Terkel Gjervig Nielsen
react 19.2.3 (MIT) — https://github.com/facebook/react
  Copyright (c) Meta Platforms, Inc. and affiliates.
react-dom 19.2.3 (MIT) — https://github.com/facebook/react
  Copyright (c) Meta Platforms, Inc. and affiliates.
react-is 18.3.1 (MIT) — https://github.com/facebook/react
  Copyright (c) Facebook, Inc. and its affiliates.
react-native 0.86.3 (MIT) — https://github.com/react/react-native
  Copyright (c) Meta Platforms, Inc. and affiliates.
react-native-safe-area-context 5.7.0 (MIT) — https://github.com/AppAndFlow/react-native-safe-area-context
  Copyright (c) 2019 Th3rd Wave
react-native-url-polyfill 4.0.0 (MIT) — https://github.com/charpeni/react-native-url-polyfill
  Copyright (c) 2019 Nicolas Charpentier
react-native-web 0.21.4 (MIT) — https://github.com/necolas/react-native-web
  Copyright (c) Nicolas Gallagher.
  Copyright (c) Meta Platforms, Inc. and affiliates.
react-refresh 0.14.2 (MIT) — https://github.com/facebook/react
  Copyright (c) Facebook, Inc. and its affiliates.
regenerator-runtime 0.13.11 (MIT) — https://github.com/facebook/regenerator/tree/main/packages/runtime
  Copyright (c) 2014-present, Facebook, Inc.
resolve 1.22.13 (MIT) — ssh://github.com/browserify/resolve
  Copyright (c) 2012 James Halliday
resolve-from 5.0.0 (MIT) — https://github.com/sindresorhus/resolve-from
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
sandbox-cli-detector 0.2.0 (MIT) — https://github.com/davidmokos/sandbox-cli-detector
  Copyright (c) 2026 David Mokos
scheduler 0.27.0 (MIT) — https://github.com/facebook/react
  Copyright (c) Meta Platforms, Inc. and affiliates.
shebang-command 2.0.0 (MIT) — https://github.com/kevva/shebang-command
  Copyright (c) Kevin Mårtensson <kevinmartensson@gmail.com> (github.com/kevva)
shebang-regex 3.0.0 (MIT) — https://github.com/sindresorhus/shebang-regex
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
sisteransi 1.0.5 (MIT) — https://github.com/terkelg/sisteransi
  Copyright (c) 2018 Terkel Gjervig Nielsen
stacktrace-parser 0.1.11 (MIT) — https://github.com/errwischt/stacktrace-parser
  Copyright (c) 2014-2019 Georg Tavonius
string-width 4.2.3 (MIT) — https://github.com/sindresorhus/string-width
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
strip-ansi 5.2.0 (MIT) — https://github.com/chalk/strip-ansi
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
strip-ansi 6.0.1 (MIT) — https://github.com/chalk/strip-ansi
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
styleq 0.1.3 (MIT) — https://github.com/necolas/styleq
  Copyright (c) Nicolas Gallagher
supports-color 5.5.0 (MIT) — https://github.com/chalk/supports-color
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
supports-color 5.5.0 (MIT) — https://github.com/chalk/supports-color
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
supports-color 7.2.0 (MIT) — https://github.com/chalk/supports-color
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
supports-color 8.1.1 (MIT) — https://github.com/chalk/supports-color
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
supports-hyperlinks 2.3.0 (MIT) — https://github.com/jamestalmage/supports-hyperlinks
  Copyright (c) James Talmage <james@talmage.io> (github.com/jamestalmage)
supports-preserve-symlinks-flag 1.0.0 (MIT) — https://github.com/inspect-js/node-supports-preserve-symlinks-flag
  Copyright (c) 2022 Inspect JS
terminal-link 2.1.1 (MIT) — https://github.com/sindresorhus/terminal-link
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
tinyglobby 0.2.17 (MIT) — https://github.com/SuperchupuDev/tinyglobby
  Copyright (c) 2024 Madeline Gurriarán
toidentifier 1.0.1 (MIT) — https://github.com/component/toidentifier
  Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>
toqr 0.1.1 (MIT) — https://github.com/kitten/toqr
  Copyright (c) Phil Pluckthun,
  Copyright (c) 650 Industries, Inc. (aka Expo),
type-fest 0.21.3 ((MIT OR CC0-1.0)) — https://github.com/sindresorhus/type-fest
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https:/sindresorhus.com)
type-fest 0.7.1 ((MIT OR CC0-1.0)) — https://github.com/sindresorhus/type-fest
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
ua-parser-js 1.0.41 (MIT) — https://github.com/faisalman/ua-parser-js
  Copyright (c) 2012-2025 Faisal Salman <<f@faisalman.com>>
undici-types 8.9.0 (MIT) — https://github.com/nodejs/undici
  Copyright (c) Matteo Collina and Undici contributors
whatwg-url-minimum 0.1.2 (MIT) — https://github.com/kitten/whatwg-url-minimum
  Copyright (c) Phil Pluckthun,
  Copyright (c) 650 Industries, Inc. (aka Expo),
  Copyright (c) Sebastian Mayr
wrap-ansi 7.0.0 (MIT) — https://github.com/chalk/wrap-ansi
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)
yargs 17.7.3 (MIT) — https://github.com/yargs/yargs
  Copyright 2010 James Halliday (mail@substack.net); Modified work Copyright 2014 Contributors (ben@npmjs.com)
zod 3.25.76 (MIT) — https://github.com/colinhacks/zod
  Copyright (c) 2025 Colin McDonnell
------------------------------------------------------------------------
MIT License

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

========================================================================
@babel/parser 7.29.11 (MIT) — https://github.com/babel/babel
  Copyright (C) 2012-2014 by various contributors (see AUTHORS)
@jridgewell/gen-mapping 0.3.13 (MIT) — https://github.com/jridgewell/sourcemaps
  Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
@jridgewell/remapping 2.3.5 (MIT) — https://github.com/jridgewell/sourcemaps
  Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
@jridgewell/resolve-uri 3.1.2 (MIT) — https://github.com/jridgewell/resolve-uri
  Copyright 2019 Justin Ridgewell <jridgewell@google.com>
@jridgewell/source-map 0.3.11 (MIT) — https://github.com/jridgewell/sourcemaps
  Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
@jridgewell/sourcemap-codec 1.6.0 (MIT) — https://github.com/jridgewell/sourcemaps
  Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
@jridgewell/trace-mapping 0.3.31 (MIT) — https://github.com/jridgewell/sourcemaps
  Copyright 2024 Justin Ridgewell <justin@ridgewell.name>
@xmldom/xmldom 0.8.15 (MIT) — https://github.com/xmldom/xmldom
  Copyright 2019 - present Christopher J. Brody and other contributors, as listed in: https://github.com/xmldom/xmldom/graphs/contributors
  Copyright 2012 - 2017 @jindw <jindw@xidea.org> and other contributors, as listed in: https://github.com/jindw/xmldom/graphs/contributors
@xmldom/xmldom 0.9.12 (MIT) — https://github.com/xmldom/xmldom
  Copyright 2019 - present Christopher J. Brody and other contributors, as listed in: https://github.com/xmldom/xmldom/graphs/contributors
  Copyright 2012 - 2017 @jindw <jindw@xidea.org> and other contributors, as listed in: https://github.com/jindw/xmldom/graphs/contributors
asap 2.0.6 (MIT) — https://github.com/kriskowal/asap
  Copyright 2009–2014 Contributors. All rights reserved.
color-convert 1.9.3 (MIT) — https://github.com/Qix-/color-convert
  Copyright (c) 2011-2016 Heather Arthur <fayearthur@gmail.com>
color-convert 1.9.3 (MIT) — https://github.com/Qix-/color-convert
  Copyright (c) 2011-2016 Heather Arthur <fayearthur@gmail.com>
color-convert 2.0.1 (MIT) — https://github.com/Qix-/color-convert
  Copyright (c) 2011-2016 Heather Arthur <fayearthur@gmail.com>
convert-source-map 2.0.0 (MIT) — https://github.com/thlorenz/convert-source-map
  Copyright 2013 Thorsten Lorenz.
  All rights reserved.
core-js-compat 3.51.0 (MIT) — https://github.com/zloirock/core-js
  Copyright (c) 2013–2025 Denis Pushkarev (zloirock.ru)
  Copyright (c) 2025–2026 CoreJS Company (core-js.io)
emoji-regex 8.0.0 (MIT) — https://github.com/mathiasbynens/emoji-regex
  Copyright Mathias Bynens <https://mathiasbynens.be/>
error-stack-parser 2.1.4 (MIT) — https://github.com/stacktracejs/error-stack-parser
  Copyright (c) 2017 Eric Wendelin and other contributors
fdir 6.5.0 (MIT) — https://github.com/thecodrr/fdir
  Copyright 2023 Abdullah Atta
function-bind 1.1.2 (MIT) — https://github.com/Raynos/function-bind
  Copyright (c) 2013 Raynos.
gensync 1.0.0-beta.2 (MIT) — https://github.com/loganfsmyth/gensync
  Copyright 2018 Logan Smyth <loganfsmyth@gmail.com>
jsesc 3.1.0 (MIT) — https://github.com/mathiasbynens/jsesc
  Copyright Mathias Bynens <https://mathiasbynens.be/>
node-int64 0.4.0 (MIT) — https://github.com/broofa/node-int64
  Copyright (c) 2014 Robert Kieffer
pngjs 3.4.0 (MIT) — https://github.com/lukeapage/pngjs2
  pngjs2 original work Copyright (c) 2015 Luke Page & Original Contributors
  pngjs derived work Copyright (c) 2012 Kuba Niegowski
postcss-value-parser 4.2.0 (MIT) — https://github.com/TrySound/postcss-value-parser
  Copyright (c) Bogdan Chadkin <trysound@yandex.ru>
promise 7.3.1 (MIT) — https://github.com/then/promise
  Copyright (c) 2014 Forbes Lindesay
promise 8.3.0 (MIT) — https://github.com/then/promise
  Copyright (c) 2014 Forbes Lindesay
regenerate 1.5.0 (MIT) — https://github.com/mathiasbynens/regenerate
  Copyright Mathias Bynens <https://mathiasbynens.be/>
regenerate-unicode-properties 10.3.0 (MIT) — https://github.com/mathiasbynens/regenerate-unicode-properties
  Copyright Mathias Bynens <https://mathiasbynens.be/>
regexpu-core 6.5.3 (MIT) — https://github.com/mathiasbynens/regexpu-core
  Copyright Mathias Bynens <https://mathiasbynens.be/>
setimmediate 1.0.5 (MIT) — https://github.com/YuzuJS/setImmediate
  Copyright (c) 2012 Barnesandnoble.com, llc, Donavon West, and Domenic Denicola
stackframe 1.3.4 (MIT) — https://github.com/stacktracejs/stackframe
  Copyright (c) 2017 Eric Wendelin and other contributors
throat 5.0.0 (MIT) — https://github.com/ForbesLindesay/throat
  Copyright (c) 2013 Forbes Lindesay
unicode-canonical-property-names-ecmascript 2.0.1 (MIT) — https://github.com/mathiasbynens/unicode-canonical-property-names-ecmascript
  Copyright Mathias Bynens <https://mathiasbynens.be/>
unicode-match-property-ecmascript 2.0.0 (MIT) — https://github.com/mathiasbynens/unicode-match-property-ecmascript
  Copyright Mathias Bynens <https://mathiasbynens.be/>
unicode-match-property-value-ecmascript 2.2.1 (MIT) — https://github.com/mathiasbynens/unicode-match-property-value-ecmascript
  Copyright Mathias Bynens <https://mathiasbynens.be/>
unicode-property-aliases-ecmascript 2.2.0 (MIT) — https://github.com/mathiasbynens/unicode-property-aliases-ecmascript
  Copyright Mathias Bynens <https://mathiasbynens.be/>
vlq 1.0.1 (MIT) — https://github.com/Rich-Harris/vlq
  Copyright (c) 2017 [these people](https://github.com/Rich-Harris/vlq/graphs/contributors)
whatwg-fetch 3.6.20 (MIT) — https://github.com/github/fetch
  Copyright (c) 2014-2023 GitHub, Inc.
ws 8.22.0 (MIT) — https://github.com/websockets/ws
  Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
  Copyright (c) 2013 Arnout Kazemier and contributors
  Copyright (c) 2016 Luigi Pinca and contributors
xml2js 0.6.0 (MIT) — https://github.com/Leonidas-from-XIV/node-xml2js
  Copyright 2010, 2011, 2012, 2013. All rights reserved.
------------------------------------------------------------------------
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

========================================================================
@expo/cli 57.0.32 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/code-signing-certificates 0.0.6 (MIT) — https://github.com/expo/code-signing-certificates
  Copyright (c) 2020-present 650 Industries, Inc. (aka Expo)
@expo/config 57.0.10 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/config-plugins 57.0.11 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/config-types 57.0.2 (MIT) — https://github.com/expo/expo
  Copyright (c) 2020-present 650 Industries, Inc. (aka Expo)
@expo/devcert 1.2.2 (MIT) — https://github.com/expo/devcert
  Copyright (c) 2017 Dave Wasmer
  Copyright (c) 2021-present 650 Industries, Inc. (aka Expo)
@expo/devtools 57.0.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/dom-webview 57.0.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/env 2.4.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2023-present 650 Industries, Inc. (aka Expo)
@expo/env 2.4.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2023-present 650 Industries, Inc. (aka Expo)
@expo/env 2.4.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2023-present 650 Industries, Inc. (aka Expo)
@expo/env 2.5.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2023-present 650 Industries, Inc. (aka Expo)
@expo/expo-modules-macros-plugin 0.6.1 (MIT) — https://github.com/expo/expo-modules-macros-plugin
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/fingerprint 0.20.14 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/image-utils 0.11.6 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/inline-modules 0.1.8 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/json-file 11.0.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/json-file 11.0.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/json-file 11.2.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/local-build-cache-provider 57.0.9 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/log-box 57.0.4 (MIT) — https://github.com/expo/expo/tree/main/packages/@expo/log-box
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/metro-config 57.0.13 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/metro-file-map 57.0.4 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/osascript 2.8.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/package-manager 1.14.2 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/plist 0.8.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/prebuild-config 57.0.19 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/require-utils 57.0.6 (MIT) — https://github.com/expo/expo
  Copyright (c) 2025-present 650 Industries, Inc. (aka Expo)
@expo/router-server 57.0.14 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
@expo/schema-utils 57.0.2 (MIT) — https://github.com/expo/expo
  Copyright (c) 2025-present 650 Industries, Inc. (aka Expo)
@expo/sdk-runtime-versions 1.0.1 (MIT)
  Copyright (c) 2025-present 650 Industries, Inc. (aka Expo)
@expo/spawn-async 1.8.0 (MIT) — https://github.com/expo/spawn-async
  Copyright (c) 2015 650 Industries
@expo/sudo-prompt 9.3.2 (MIT) — https://github.com/expo/sudo-prompt
  Copyright (c) 2015 Joran Dirk Greef
@expo/vector-icons 15.1.1 (MIT) — https://github.com/expo/vector-icons
  Copyright (c) 2015 Joel Arvidsson
  Copyright (c) 2020 650 Industries
@expo/ws-tunnel 2.0.1 (MIT)
  Copyright (c) 2025-present 650 Industries, Inc. (aka Expo)
@expo/xcpretty 4.4.7 (MIT) — https://github.com/expo/expo
  Copyright (c) 2013-2016 Marin Usalj
  Copyright (c) 2021-present 650 Industries, Inc. (aka Expo)
anser 1.4.10 (MIT) — https://github.com/IonicaBizau/anser
  Copyright (c) 2012-20 Ionică Bizău <bizauionica@gmail.com> (https://ionicabizau.net)
arg 5.0.2 (MIT) — https://github.com/vercel/arg
  Copyright (c) 2021 Vercel, Inc.
babel-preset-expo 57.0.16 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
base64-js 1.5.1 (MIT) — https://github.com/beatgammit/base64-js
  Copyright (c) 2014 Jameson Little
braces 3.0.3 (MIT) — https://github.com/micromatch/braces
  Copyright (c) 2014-present, Jon Schlinkert.
browserslist 4.29.5 (MIT) — https://github.com/browserslist/browserslist
  Copyright 2014 Andrey Sitnik <andrey@sitnik.es> and other contributors
ci-info 2.0.0 (MIT) — https://github.com/watson/ci-info
  Copyright (c) 2016-2018 Thomas Watson Steen
ci-info 3.9.0 (MIT) — https://github.com/watson/ci-info
  Copyright (c) 2016 Thomas Watson Steen
ci-info 3.9.0 (MIT) — https://github.com/watson/ci-info
  Copyright (c) 2016 Thomas Watson Steen
cli-cursor 2.1.0 (MIT) — https://github.com/sindresorhus/cli-cursor
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
color-name 1.1.3 (MIT) — https://github.com/dfcreative/color-name
  Copyright (c) 2015 Dmitry Ivanov
color-name 1.1.3 (MIT) — https://github.com/dfcreative/color-name
  Copyright (c) 2015 Dmitry Ivanov
color-name 1.1.4 (MIT) — https://github.com/colorjs/color-name
  Copyright (c) 2015 Dmitry Ivanov
cross-fetch 3.2.0 (MIT) — https://github.com/lquixada/cross-fetch
  Copyright (c) 2017 Leonardo Quixadá
cross-spawn 7.0.6 (MIT) — https://github.com/moxystudio/node-cross-spawn
  Copyright (c) 2018 Made With MOXY Lda <hello@moxy.studio>
deepmerge 4.3.1 (MIT) — https://github.com/TehShrike/deepmerge
  Copyright (c) 2012 James Halliday, Josh Duff, and other contributors
defaults 1.0.4 (MIT) — https://github.com/sindresorhus/node-defaults
  Copyright (c) 2022 Sindre Sorhus
  Copyright (c) 2015 Elijah Insua
destroy 1.2.0 (MIT) — https://github.com/stream-utils/destroy
  Copyright (c) 2014 Jonathan Ong me@jongleberry.com
  Copyright (c) 2015-2022 Douglas Christopher Wilson doug@somethingdoug.com
ee-first 1.1.1 (MIT) — https://github.com/jonathanong/ee-first
  Copyright (c) 2014 Jonathan Ong me@jongleberry.com
escape-string-regexp 1.0.5 (MIT) — https://github.com/sindresorhus/escape-string-regexp
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
escape-string-regexp 1.0.5 (MIT) — https://github.com/sindresorhus/escape-string-regexp
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
event-target-shim 5.0.1 (MIT) — https://github.com/mysticatea/event-target-shim
  Copyright (c) 2015 Toru Nagashima
expo 57.0.31 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-asset 57.0.20 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-build-properties 57.0.22 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-constants 57.0.22 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-file-system 57.0.7 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-font 57.0.4 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-font 58.0.10 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-keep-awake 57.0.2 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-modules-autolinking 57.0.16 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-modules-core 57.0.24 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-modules-jsi 57.1.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-network 57.0.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-secure-store 57.0.4 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-server 57.0.3 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-splash-screen 57.0.10 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-status-bar 57.0.1 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
expo-system-ui 57.0.4 (MIT) — https://github.com/expo/expo
  Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)
fill-range 7.1.1 (MIT) — https://github.com/jonschlinkert/fill-range
  Copyright (c) 2014-present, Jon Schlinkert.
getenv 2.0.0 (MIT) — https://github.com/ctavan/node-getenv
  Copyright (c) 2012-2019 Christoph Tavan <dev@tavan.de>
http-errors 2.0.1 (MIT) — https://github.com/jshttp/http-errors
  Copyright (c) 2014 Jonathan Ong me@jongleberry.com
  Copyright (c) 2016 Douglas Christopher Wilson doug@somethingdoug.com
inline-style-prefixer 7.0.1 (MIT) — https://github.com/robinweser/inline-style-prefixer
  Copyright (c) 2015 Robin Frischmann
is-core-module 2.17.0 (MIT) — https://github.com/inspect-js/is-core-module
  Copyright (c) 2014 Dave Justice
is-number 7.0.0 (MIT) — https://github.com/jonschlinkert/is-number
  Copyright (c) 2014-present, Jon Schlinkert.
js-tokens 4.0.0 (MIT) — https://github.com/lydell/js-tokens
  Copyright (c) 2014, 2015, 2016, 2017, 2018 Simon Lydell
kleur 3.0.3 (MIT) — https://github.com/lukeed/kleur
  Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com)
loose-envify 1.4.0 (MIT) — https://github.com/zertosh/loose-envify
  Copyright (c) 2015 Andres Suarez <zertosh@gmail.com>
merge-options 3.0.4 (MIT) — https://github.com/schnittstabil/merge-options
  Copyright (c) Michael Mayer <michael@schnittstabil.de>
merge-stream 2.0.0 (MIT) — https://github.com/grncdr/merge-stream
  Copyright (c) Stephen Sugden <me@stephensugden.com> (stephensugden.com)
micromatch 4.0.8 (MIT) — https://github.com/micromatch/micromatch
  Copyright (c) 2014-present, Jon Schlinkert.
mime 1.6.0 (MIT) — https://github.com/broofa/node-mime
  Copyright (c) 2010 Benjamin Thomas, Robert Kieffer
ms 2.0.0 (MIT) — https://github.com/zeit/ms
  Copyright (c) 2016 Zeit, Inc.
ms 2.0.0 (MIT) — https://github.com/zeit/ms
  Copyright (c) 2016 Zeit, Inc.
ms 2.0.0 (MIT) — https://github.com/zeit/ms
  Copyright (c) 2016 Zeit, Inc.
ms 2.0.0 (MIT) — https://github.com/zeit/ms
  Copyright (c) 2016 Zeit, Inc.
ms 2.0.0 (MIT) — https://github.com/zeit/ms
  Copyright (c) 2016 Zeit, Inc.
ms 2.1.3 (MIT) — https://github.com/vercel/ms
  Copyright (c) 2020 Vercel, Inc.
nanoid 3.3.20 (MIT) — https://github.com/ai/nanoid
  Copyright 2017 Andrey Sitnik <andrey@sitnik.ru>
node-fetch 2.7.0 (MIT) — https://github.com/bitinn/node-fetch
  Copyright (c) 2016 David Frank
nullthrows 1.1.1 (MIT) — https://github.com/zertosh/nullthrows
  Copyright (c) 2016 Andres Suarez
object-assign 4.1.1 (MIT) — https://github.com/sindresorhus/object-assign
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
onetime 2.0.1 (MIT) — https://github.com/sindresorhus/onetime
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
path-parse 1.0.7 (MIT) — https://github.com/jbgutierrez/path-parse
  Copyright (c) 2015 Javier Blanco
picomatch 2.3.2 (MIT) — https://github.com/micromatch/picomatch
  Copyright (c) 2017-present, Jon Schlinkert.
picomatch 2.3.2 (MIT) — https://github.com/micromatch/picomatch
  Copyright (c) 2017-present, Jon Schlinkert.
picomatch 4.0.7 (MIT) — https://github.com/micromatch/picomatch
  Copyright (c) 2017-present, Jon Schlinkert.
postcss 8.5.32 (MIT) — https://github.com/postcss/postcss
  Copyright 2013 Andrey Sitnik <andrey@sitnik.es>
regjsgen 0.8.0 (MIT) — https://github.com/bnjmnt4n/regjsgen
  Copyright 2014-2020 Benjamin Tan <https://ofcr.se/>
require-directory 2.1.1 (MIT) — https://github.com/troygoode/node-require-directory
  Copyright (c) 2011 Troy Goode <troygoode@gmail.com>
restore-cursor 2.0.0 (MIT) — https://github.com/sindresorhus/restore-cursor
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
safe-buffer 5.2.1 (MIT) — https://github.com/feross/safe-buffer
  Copyright (c) Feross Aboukhadijeh
serialize-error 2.1.0 (MIT) — https://github.com/sindresorhus/serialize-error
  Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)
simple-plist 1.3.1 (MIT) — https://github.com/wollardj/simple-plist
  Copyright (c) 2013 Joe Wollard
slugify 1.6.9 (MIT) — https://github.com/simov/slugify
  Copyright (c) Simeon Velichkov <simeonvelichkov@gmail.com>
source-map-support 0.5.21 (MIT) — https://github.com/evanw/node-source-map-support
  Copyright (c) 2014 Evan Wallace
statuses 1.5.0 (MIT) — https://github.com/jshttp/statuses
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>
statuses 2.0.2 (MIT) — https://github.com/jshttp/statuses
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>
statuses 2.0.2 (MIT) — https://github.com/jshttp/statuses
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2016 Douglas Christopher Wilson <doug@somethingdoug.com>
to-regex-range 5.0.1 (MIT) — https://github.com/micromatch/to-regex-range
  Copyright (c) 2015-present, Jon Schlinkert.
update-browserslist-db 1.3.4 (MIT) — https://github.com/browserslist/update-db
  Copyright 2022 Andrey Sitnik <andrey@sitnik.es> and other contributors
utils-merge 1.0.1 (MIT) — https://github.com/jaredhanson/utils-merge
  Copyright (c) 2013-2017 Jared Hanson
whatwg-url 5.0.0 (MIT) — https://github.com/jsdom/whatwg-url
  Copyright (c) 2015–2016 Sebastian Mayr
ws 7.5.13 (MIT) — https://github.com/websockets/ws
  Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
xmlbuilder 11.0.1 (MIT) — https://github.com/oozcitak/xmlbuilder-js
  Copyright (c) 2013 Ozgur Ozcitak
xmlbuilder 15.1.1 (MIT) — https://github.com/oozcitak/xmlbuilder-js
  Copyright (c) 2013 Ozgur Ozcitak
------------------------------------------------------------------------
The MIT License (MIT)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

========================================================================
@isaacs/ttlcache 1.4.1 (ISC) — https://github.com/isaacs/ttlcache
  Copyright (c) 2022-2023 - Isaac Z. Schlueter and Contributors
graceful-fs 4.2.11 (ISC) — https://github.com/isaacs/node-graceful-fs
  Copyright (c) 2011-2022 Isaac Z. Schlueter, Ben Noordhuis, and Contributors
inherits 2.0.4 (ISC) — https://github.com/isaacs/inherits
  Copyright (c) Isaac Z. Schlueter
isexe 2.0.0 (ISC) — https://github.com/isaacs/isexe
  Copyright (c) Isaac Z. Schlueter and Contributors
lru-cache 10.4.3 (ISC) — https://github.com/isaacs/node-lru-cache
  Copyright (c) 2010-2023 Isaac Z. Schlueter and Contributors
lru-cache 5.1.1 (ISC) — https://github.com/isaacs/node-lru-cache
  Copyright (c) Isaac Z. Schlueter and Contributors
npm-package-arg 11.0.3 (ISC) — https://github.com/npm/npm-package-arg
  Copyright (c) npm, Inc.
proc-log 4.2.0 (ISC) — https://github.com/npm/proc-log
  Copyright (c) GitHub, Inc.
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 6.3.1 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
semver 7.8.5 (ISC) — https://github.com/npm/node-semver
  Copyright (c) Isaac Z. Schlueter and Contributors
signal-exit 3.0.7 (ISC) — https://github.com/tapjs/signal-exit
  Copyright (c) 2015, Contributors
which 2.0.2 (ISC) — https://github.com/isaacs/node-which
  Copyright (c) Isaac Z. Schlueter and Contributors
yallist 3.1.1 (ISC) — https://github.com/isaacs/yallist
  Copyright (c) Isaac Z. Schlueter and Contributors
------------------------------------------------------------------------
The ISC License

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR
IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

========================================================================
@react-native/assets-registry 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/babel-plugin-codegen 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/codegen 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/community-cli-plugin 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/debugger-frontend 0.86.3 (BSD-3-Clause) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: BSD-3-Clause. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/debugger-shell 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/dev-middleware 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/gradle-plugin 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/js-polyfills 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/normalize-colors 0.74.89 (MIT) — https://github.com/facebook/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/normalize-colors 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@react-native/virtualized-lists 0.86.3 (MIT) — https://github.com/react/react-native
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
@sinclair/typebox 0.27.12 (MIT) — https://github.com/sinclairzx81/sinclair-typebox
  Copyright (c) 2017-2023 Haydn Paterson (sinclair) <haydn.developer@gmail.com>
------------------------------------------------------------------------
TypeBox: JSON Schema Type Builder with Static Type Resolution for TypeScript

The MIT License (MIT)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

========================================================================
@types/istanbul-lib-coverage 2.0.6 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
@types/istanbul-lib-report 3.0.3 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
@types/istanbul-reports 3.0.4 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
@types/node 26.6.5 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
@types/yargs 17.0.35 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
@types/yargs-parser 21.0.3 (MIT) — https://github.com/DefinitelyTyped/DefinitelyTyped
  Copyright (c) Microsoft Corporation.
------------------------------------------------------------------------
MIT License

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE

========================================================================
@ungap/structured-clone 1.4.0 (ISC) — https://github.com/ungap/structured-clone
  Copyright (c) 2021, Andrea Giammarchi, @WebReflection
picocolors 1.1.1 (ISC) — https://github.com/alexeyraspopov/picocolors
  Copyright (c) 2021-2024 Oleksii Raspopov, Kostiantyn Denysov, Anton Verinov
------------------------------------------------------------------------
ISC License

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE
OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.

========================================================================
accepts 1.3.8 (MIT) — https://github.com/jshttp/accepts
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
accepts 2.0.0 (MIT) — https://github.com/jshttp/accepts
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
agent-base 7.1.4 (MIT) — https://github.com/TooTallNate/proxy-agents
  Copyright (c) 2013 Nathan Rajlich <nathan@tootallnate.net>
bytes 3.1.2 (MIT) — https://github.com/visionmedia/bytes.js
  Copyright (c) 2012-2014 TJ Holowaychuk <tj@vision-media.ca>
  Copyright (c) 2015 Jed Watson <jed.watson@me.com>
commander 12.1.0 (MIT) — https://github.com/tj/commander.js
  Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>
commander 2.20.3 (MIT) — https://github.com/tj/commander.js
  Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>
commander 7.2.0 (MIT) — https://github.com/tj/commander.js
  Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>
compressible 2.0.18 (MIT) — https://github.com/jshttp/compressible
  Copyright (c) 2013 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2014 Jeremiah Senkpiel <fishrock123@rocketmail.com>
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
compression 1.8.2 (MIT) — https://github.com/expressjs/compression
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2014-2015 Douglas Christopher Wilson <doug@somethingdoug.com>
connect 3.7.0 (MIT) — https://github.com/senchalabs/connect
  Copyright (c) 2010 Sencha Inc.
  Copyright (c) 2011 LearnBoost
  Copyright (c) 2011-2014 TJ Holowaychuk
  Copyright (c) 2015 Douglas Christopher Wilson
content-type 2.1.0 (MIT) — https://github.com/jshttp/content-type
  Copyright (c) 2015 Douglas Christopher Wilson
debug 2.6.9 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 2.6.9 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 2.6.9 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 2.6.9 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 2.6.9 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 3.2.7 (MIT) — https://github.com/visionmedia/debug
  Copyright (c) 2014 TJ Holowaychuk <tj@vision-media.ca>
debug 4.4.3 (MIT) — https://github.com/debug-js/debug
  Copyright (c) 2014-2017 TJ Holowaychuk <tj@vision-media.ca>
  Copyright (c) 2018-2021 Josh Junon
depd 2.0.0 (MIT) — https://github.com/dougwilson/nodejs-depd
  Copyright (c) 2014-2018 Douglas Christopher Wilson
encodeurl 1.0.2 (MIT) — https://github.com/pillarjs/encodeurl
  Copyright (c) 2016 Douglas Christopher Wilson
encodeurl 2.0.0 (MIT) — https://github.com/pillarjs/encodeurl
  Copyright (c) 2016 Douglas Christopher Wilson
encodeurl 2.0.0 (MIT) — https://github.com/pillarjs/encodeurl
  Copyright (c) 2016 Douglas Christopher Wilson
escape-html 1.0.3 (MIT) — https://github.com/component/escape-html
  Copyright (c) 2012-2013 TJ Holowaychuk
  Copyright (c) 2015 Andreas Lubbe
  Copyright (c) 2015 Tiancheng "Timothy" Gu
etag 1.8.1 (MIT) — https://github.com/jshttp/etag
  Copyright (c) 2014-2016 Douglas Christopher Wilson
finalhandler 1.1.2 (MIT) — https://github.com/pillarjs/finalhandler
  Copyright (c) 2014-2017 Douglas Christopher Wilson <doug@somethingdoug.com>
fresh 0.5.2 (MIT) — https://github.com/jshttp/fresh
  Copyright (c) 2012 TJ Holowaychuk <tj@vision-media.ca>
  Copyright (c) 2016-2017 Douglas Christopher Wilson <doug@somethingdoug.com>
https-proxy-agent 7.0.6 (MIT) — https://github.com/TooTallNate/proxy-agents
  Copyright (c) 2013 Nathan Rajlich <nathan@tootallnate.net>
mime-db 1.52.0 (MIT) — https://github.com/jshttp/mime-db
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015-2022 Douglas Christopher Wilson <doug@somethingdoug.com>
mime-db 1.54.0 (MIT) — https://github.com/jshttp/mime-db
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015-2022 Douglas Christopher Wilson <doug@somethingdoug.com>
mime-types 2.1.35 (MIT) — https://github.com/jshttp/mime-types
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
mime-types 3.0.2 (MIT) — https://github.com/jshttp/mime-types
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
negotiator 0.6.3 (MIT) — https://github.com/jshttp/negotiator
  Copyright (c) 2012-2014 Federico Romero
  Copyright (c) 2012-2014 Isaac Z. Schlueter
  Copyright (c) 2014-2015 Douglas Christopher Wilson
negotiator 0.6.4 (MIT) — https://github.com/jshttp/negotiator
  Copyright (c) 2012-2014 Federico Romero
  Copyright (c) 2012-2014 Isaac Z. Schlueter
  Copyright (c) 2014-2015 Douglas Christopher Wilson
negotiator 1.1.0 (MIT) — https://github.com/jshttp/negotiator
  Copyright (c) 2012-2014 Federico Romero
  Copyright (c) 2012-2014 Isaac Z. Schlueter
  Copyright (c) 2014-2015 Douglas Christopher Wilson
on-finished 2.3.0 (MIT) — https://github.com/jshttp/on-finished
  Copyright (c) 2013 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2014 Douglas Christopher Wilson <doug@somethingdoug.com>
on-finished 2.4.2 (MIT) — https://github.com/jshttp/on-finished
  Copyright (c) 2013 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2014 Douglas Christopher Wilson <doug@somethingdoug.com>
on-headers 1.1.0 (MIT) — https://github.com/jshttp/on-headers
  Copyright (c) 2014 Douglas Christopher Wilson
parseurl 1.3.3 (MIT) — https://github.com/pillarjs/parseurl
  Copyright (c) 2014 Jonathan Ong <me@jongleberry.com>
  Copyright (c) 2014-2017 Douglas Christopher Wilson <doug@somethingdoug.com>
progress 2.0.3 (MIT) — https://github.com/visionmedia/node-progress
  Copyright (c) 2017 TJ Holowaychuk <tj@vision-media.ca>
range-parser 1.2.1 (MIT) — https://github.com/jshttp/range-parser
  Copyright (c) 2012-2014 TJ Holowaychuk <tj@vision-media.ca>
  Copyright (c) 2015-2016 Douglas Christopher Wilson <doug@somethingdoug.com
send 0.19.2 (MIT) — https://github.com/pillarjs/send
  Copyright (c) 2012 TJ Holowaychuk
  Copyright (c) 2014-2022 Douglas Christopher Wilson
serve-static 1.16.3 (MIT) — https://github.com/expressjs/serve-static
  Copyright (c) 2010 Sencha Inc.
  Copyright (c) 2011 LearnBoost
  Copyright (c) 2011 TJ Holowaychuk
  Copyright (c) 2014-2016 Douglas Christopher Wilson
unpipe 1.0.0 (MIT) — https://github.com/stream-utils/unpipe
  Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
vary 1.1.2 (MIT) — https://github.com/jshttp/vary
  Copyright (c) 2014-2017 Douglas Christopher Wilson
------------------------------------------------------------------------
(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

========================================================================
argparse 2.0.1 (Python-2.0) — https://github.com/nodeca/argparse
  i.e., "Copyright (c) 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010,
  Copyright (c) 1991 - 1995, Stichting Mathematisch Centrum Amsterdam,
------------------------------------------------------------------------
A. HISTORY OF THE SOFTWARE
==========================

Python was created in the early 1990s by Guido van Rossum at Stichting
Mathematisch Centrum (CWI, see http://www.cwi.nl) in the Netherlands
as a successor of a language called ABC.  Guido remains Python's
principal author, although it includes many contributions from others.

In 1995, Guido continued his work on Python at the Corporation for
National Research Initiatives (CNRI, see http://www.cnri.reston.va.us)
in Reston, Virginia where he released several versions of the
software.

In May 2000, Guido and the Python core development team moved to
BeOpen.com to form the BeOpen PythonLabs team.  In October of the same
year, the PythonLabs team moved to Digital Creations, which became
Zope Corporation.  In 2001, the Python Software Foundation (PSF, see
https://www.python.org/psf/) was formed, a non-profit organization
created specifically to own Python-related Intellectual Property.
Zope Corporation was a sponsoring member of the PSF.

All Python releases are Open Source (see http://www.opensource.org for
the Open Source Definition).  Historically, most, but not all, Python
releases have also been GPL-compatible; the table below summarizes
the various releases.

    Release         Derived     Year        Owner       GPL-
                    from                                compatible? (1)

    0.9.0 thru 1.2              1991-1995   CWI         yes
    1.3 thru 1.5.2  1.2         1995-1999   CNRI        yes
    1.6             1.5.2       2000        CNRI        no
    2.0             1.6         2000        BeOpen.com  no
    1.6.1           1.6         2001        CNRI        yes (2)
    2.1             2.0+1.6.1   2001        PSF         no
    2.0.1           2.0+1.6.1   2001        PSF         yes
    2.1.1           2.1+2.0.1   2001        PSF         yes
    2.1.2           2.1.1       2002        PSF         yes
    2.1.3           2.1.2       2002        PSF         yes
    2.2 and above   2.1.1       2001-now    PSF         yes

Footnotes:

(1) GPL-compatible doesn't mean that we're distributing Python under
    the GPL.  All Python licenses, unlike the GPL, let you distribute
    a modified version without making your changes open source.  The
    GPL-compatible licenses make it possible to combine Python with
    other software that is released under the GPL; the others don't.

(2) According to Richard Stallman, 1.6.1 is not GPL-compatible,
    because its license has a choice of law clause.  According to
    CNRI, however, Stallman's lawyer has told CNRI's lawyer that 1.6.1
    is "not incompatible" with the GPL.

Thanks to the many outside volunteers who have worked under Guido's
direction to make these releases possible.

B. TERMS AND CONDITIONS FOR ACCESSING OR OTHERWISE USING PYTHON
===============================================================

PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2
--------------------------------------------

1. This LICENSE AGREEMENT is between the Python Software Foundation
("PSF"), and the Individual or Organization ("Licensee") accessing and
otherwise using this software ("Python") in source or binary form and
its associated documentation.

2. Subject to the terms and conditions of this License Agreement, PSF hereby
grants Licensee a nonexclusive, royalty-free, world-wide license to reproduce,
analyze, test, perform and/or display publicly, prepare derivative works,
distribute, and otherwise use Python alone or in any derivative version,
provided, however, that PSF's License Agreement and PSF's notice of copyright,
2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020 Python Software Foundation;
All Rights Reserved" are retained in Python alone or in any derivative version
prepared by Licensee.

3. In the event Licensee prepares a derivative work that is based on
or incorporates Python or any part thereof, and wants to make
the derivative work available to others as provided herein, then
Licensee hereby agrees to include in any such work a brief summary of
the changes made to Python.

4. PSF is making Python available to Licensee on an "AS IS"
basis.  PSF MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, PSF MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF PYTHON WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

5. PSF SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF PYTHON
FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS AS
A RESULT OF MODIFYING, DISTRIBUTING, OR OTHERWISE USING PYTHON,
OR ANY DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

6. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

7. Nothing in this License Agreement shall be deemed to create any
relationship of agency, partnership, or joint venture between PSF and
Licensee.  This License Agreement does not grant permission to use PSF
trademarks or trade name in a trademark sense to endorse or promote
products or services of Licensee, or any third party.

8. By copying, installing or otherwise using Python, Licensee
agrees to be bound by the terms and conditions of this License
Agreement.

BEOPEN.COM LICENSE AGREEMENT FOR PYTHON 2.0
-------------------------------------------

BEOPEN PYTHON OPEN SOURCE LICENSE AGREEMENT VERSION 1

1. This LICENSE AGREEMENT is between BeOpen.com ("BeOpen"), having an
office at 160 Saratoga Avenue, Santa Clara, CA 95051, and the
Individual or Organization ("Licensee") accessing and otherwise using
this software in source or binary form and its associated
documentation ("the Software").

2. Subject to the terms and conditions of this BeOpen Python License
Agreement, BeOpen hereby grants Licensee a non-exclusive,
royalty-free, world-wide license to reproduce, analyze, test, perform
and/or display publicly, prepare derivative works, distribute, and
otherwise use the Software alone or in any derivative version,
provided, however, that the BeOpen Python License is retained in the
Software, alone or in any derivative version prepared by Licensee.

3. BeOpen is making the Software available to Licensee on an "AS IS"
basis.  BEOPEN MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, BEOPEN MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF THE SOFTWARE WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

4. BEOPEN SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF THE
SOFTWARE FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS
AS A RESULT OF USING, MODIFYING OR DISTRIBUTING THE SOFTWARE, OR ANY
DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

5. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

6. This License Agreement shall be governed by and interpreted in all
respects by the law of the State of California, excluding conflict of
law provisions.  Nothing in this License Agreement shall be deemed to
create any relationship of agency, partnership, or joint venture
between BeOpen and Licensee.  This License Agreement does not grant
permission to use BeOpen trademarks or trade names in a trademark
sense to endorse or promote products or services of Licensee, or any
third party.  As an exception, the "BeOpen Python" logos available at
http://www.pythonlabs.com/logos.html may be used according to the
permissions granted on that web page.

7. By copying, installing or otherwise using the software, Licensee
agrees to be bound by the terms and conditions of this License
Agreement.

CNRI LICENSE AGREEMENT FOR PYTHON 1.6.1
---------------------------------------

1. This LICENSE AGREEMENT is between the Corporation for National
Research Initiatives, having an office at 1895 Preston White Drive,
Reston, VA 20191 ("CNRI"), and the Individual or Organization
("Licensee") accessing and otherwise using Python 1.6.1 software in
source or binary form and its associated documentation.

2. Subject to the terms and conditions of this License Agreement, CNRI
hereby grants Licensee a nonexclusive, royalty-free, world-wide
license to reproduce, analyze, test, perform and/or display publicly,
prepare derivative works, distribute, and otherwise use Python 1.6.1
alone or in any derivative version, provided, however, that CNRI's
License Agreement and CNRI's notice of copyright, i.e., "Copyright (c)
1995-2001 Corporation for National Research Initiatives; All Rights
Reserved" are retained in Python 1.6.1 alone or in any derivative
version prepared by Licensee.  Alternately, in lieu of CNRI's License
Agreement, Licensee may substitute the following text (omitting the
quotes): "Python 1.6.1 is made available subject to the terms and
conditions in CNRI's License Agreement.  This Agreement together with
Python 1.6.1 may be located on the Internet using the following
unique, persistent identifier (known as a handle): 1895.22/1013.  This
Agreement may also be obtained from a proxy server on the Internet
using the following URL: http://hdl.handle.net/1895.22/1013".

3. In the event Licensee prepares a derivative work that is based on
or incorporates Python 1.6.1 or any part thereof, and wants to make
the derivative work available to others as provided herein, then
Licensee hereby agrees to include in any such work a brief summary of
the changes made to Python 1.6.1.

4. CNRI is making Python 1.6.1 available to Licensee on an "AS IS"
basis.  CNRI MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR
IMPLIED.  BY WAY OF EXAMPLE, BUT NOT LIMITATION, CNRI MAKES NO AND
DISCLAIMS ANY REPRESENTATION OR WARRANTY OF MERCHANTABILITY OR FITNESS
FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF PYTHON 1.6.1 WILL NOT
INFRINGE ANY THIRD PARTY RIGHTS.

5. CNRI SHALL NOT BE LIABLE TO LICENSEE OR ANY OTHER USERS OF PYTHON
1.6.1 FOR ANY INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES OR LOSS AS
A RESULT OF MODIFYING, DISTRIBUTING, OR OTHERWISE USING PYTHON 1.6.1,
OR ANY DERIVATIVE THEREOF, EVEN IF ADVISED OF THE POSSIBILITY THEREOF.

6. This License Agreement will automatically terminate upon a material
breach of its terms and conditions.

7. This License Agreement shall be governed by the federal
intellectual property law of the United States, including without
limitation the federal copyright law, and, to the extent such
U.S. federal law does not apply, by the law of the Commonwealth of
Virginia, excluding Virginia's conflict of law provisions.
Notwithstanding the foregoing, with regard to derivative works based
on Python 1.6.1 that incorporate non-separable material that was
previously distributed under the GNU General Public License (GPL), the
law of the Commonwealth of Virginia shall govern this License
Agreement only as to issues arising under or with respect to
Paragraphs 4, 5, and 7 of this License Agreement.  Nothing in this
License Agreement shall be deemed to create any relationship of
agency, partnership, or joint venture between CNRI and Licensee.  This
License Agreement does not grant permission to use CNRI trademarks or
trade name in a trademark sense to endorse or promote products or
services of Licensee, or any third party.

8. By clicking on the "ACCEPT" button where indicated, or by copying,
installing or otherwise using Python 1.6.1, Licensee agrees to be
bound by the terms and conditions of this License Agreement.

        ACCEPT

CWI LICENSE AGREEMENT FOR PYTHON 0.9.0 THROUGH 1.2
--------------------------------------------------

The Netherlands.  All rights reserved.

Permission to use, copy, modify, and distribute this software and its
documentation for any purpose and without fee is hereby granted,
provided that the above copyright notice appear in all copies and that
both that copyright notice and this permission notice appear in
supporting documentation, and that the name of Stichting Mathematisch
Centrum or CWI not be used in advertising or publicity pertaining to
distribution of the software without specific, written prior
permission.

STICHTING MATHEMATISCH CENTRUM DISCLAIMS ALL WARRANTIES WITH REGARD TO
THIS SOFTWARE, INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS, IN NO EVENT SHALL STICHTING MATHEMATISCH CENTRUM BE LIABLE
FOR ANY SPECIAL, INDIRECT OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT
OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

========================================================================
babel-plugin-react-compiler 1.0.0 (MIT) — https://github.com/facebook/react
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
balanced-match 4.0.4 (MIT) — https://github.com/juliangruber/balanced-match
------------------------------------------------------------------------
(MIT)

Original code Copyright Julian Gruber <julian@juliangruber.com>

Port to TypeScript Copyright Isaac Z. Schlueter <i@izs.me>

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

========================================================================
baseline-browser-mapping 2.11.34 (Apache-2.0) — https://github.com/web-platform-dx/baseline-browser-mapping
xcode 4.0.0 (Apache-2.0) — github:apache/cordova-node-xcode
------------------------------------------------------------------------
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

========================================================================
big-integer 1.6.52 (Unlicense) — https://github.com/peterolson/BigInteger.js
------------------------------------------------------------------------
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org>

========================================================================
bplist-creator 0.1.0 (MIT) — https://github.com/nearinfinity/node-bplist-creator
  Copyright (c) 2012 Near Infinity Corporation
js-yaml 4.3.2 (MIT) — https://github.com/nodeca/js-yaml
  Copyright (C) 2011-2015 by Vitaly Puzrin
plist 3.1.1 (MIT) — https://github.com/TooTallNate/node-plist
  Copyright (c) 2010-2017 Nathan Rajlich <nathan@tootallnate.net>
------------------------------------------------------------------------
(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software
and associated documentation files (the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE
OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

========================================================================
bplist-parser 0.3.1 (MIT) — https://github.com/nearinfinity/node-bplist-parser
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
brace-expansion 5.0.12 (MIT) — https://github.com/juliangruber/brace-expansion
  Copyright Julian Gruber <julian@juliangruber.com>
------------------------------------------------------------------------
MIT License

TypeScript port Copyright Isaac Z. Schlueter <i@izs.me>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

========================================================================
caniuse-lite 1.0.30001819 (CC-BY-4.0) — https://github.com/browserslist/caniuse-lite
------------------------------------------------------------------------
Attribution 4.0 International

=======================================================================

Creative Commons Corporation ("Creative Commons") is not a law firm and
does not provide legal services or legal advice. Distribution of
Creative Commons public licenses does not create a lawyer-client or
other relationship. Creative Commons makes its licenses and related
information available on an "as-is" basis. Creative Commons gives no
warranties regarding its licenses, any material licensed under their
terms and conditions, or any related information. Creative Commons
disclaims all liability for damages resulting from their use to the
fullest extent possible.

Using Creative Commons Public Licenses

Creative Commons public licenses provide a standard set of terms and
conditions that creators and other rights holders may use to share
original works of authorship and other material subject to copyright
and certain other rights specified in the public license below. The
following considerations are for informational purposes only, are not
exhaustive, and do not form part of our licenses.

     Considerations for licensors: Our public licenses are
     intended for use by those authorized to give the public
     permission to use material in ways otherwise restricted by
     copyright and certain other rights. Our licenses are
     irrevocable. Licensors should read and understand the terms
     and conditions of the license they choose before applying it.
     Licensors should also secure all rights necessary before
     applying our licenses so that the public can reuse the
     material as expected. Licensors should clearly mark any
     material not subject to the license. This includes other CC-
     licensed material, or material used under an exception or
     limitation to copyright. More considerations for licensors:
	wiki.creativecommons.org/Considerations_for_licensors

     Considerations for the public: By using one of our public
     licenses, a licensor grants the public permission to use the
     licensed material under specified terms and conditions. If
     the licensor's permission is not necessary for any reason--for
     example, because of any applicable exception or limitation to
     copyright--then that use is not regulated by the license. Our
     licenses grant only permissions under copyright and certain
     other rights that a licensor has authority to grant. Use of
     the licensed material may still be restricted for other
     reasons, including because others have copyright or other
     rights in the material. A licensor may make special requests,
     such as asking that all changes be marked or described.
     Although not required by our licenses, you are encouraged to
     respect those requests where reasonable. More_considerations
     for the public:
	wiki.creativecommons.org/Considerations_for_licensees

=======================================================================

Creative Commons Attribution 4.0 International Public License

By exercising the Licensed Rights (defined below), You accept and agree
to be bound by the terms and conditions of this Creative Commons
Attribution 4.0 International Public License ("Public License"). To the
extent this Public License may be interpreted as a contract, You are
granted the Licensed Rights in consideration of Your acceptance of
these terms and conditions, and the Licensor grants You such rights in
consideration of benefits the Licensor receives from making the
Licensed Material available under these terms and conditions.

Section 1 -- Definitions.

  a. Adapted Material means material subject to Copyright and Similar
     Rights that is derived from or based upon the Licensed Material
     and in which the Licensed Material is translated, altered,
     arranged, transformed, or otherwise modified in a manner requiring
     permission under the Copyright and Similar Rights held by the
     Licensor. For purposes of this Public License, where the Licensed
     Material is a musical work, performance, or sound recording,
     Adapted Material is always produced where the Licensed Material is
     synched in timed relation with a moving image.

  b. Adapter's License means the license You apply to Your Copyright
     and Similar Rights in Your contributions to Adapted Material in
     accordance with the terms and conditions of this Public License.

  c. Copyright and Similar Rights means copyright and/or similar rights
     closely related to copyright including, without limitation,
     performance, broadcast, sound recording, and Sui Generis Database
     Rights, without regard to how the rights are labeled or
     categorized. For purposes of this Public License, the rights
     specified in Section 2(b)(1)-(2) are not Copyright and Similar
     Rights.

  d. Effective Technological Measures means those measures that, in the
     absence of proper authority, may not be circumvented under laws
     fulfilling obligations under Article 11 of the WIPO Copyright
     Treaty adopted on December 20, 1996, and/or similar international
     agreements.

  e. Exceptions and Limitations means fair use, fair dealing, and/or
     any other exception or limitation to Copyright and Similar Rights
     that applies to Your use of the Licensed Material.

  f. Licensed Material means the artistic or literary work, database,
     or other material to which the Licensor applied this Public
     License.

  g. Licensed Rights means the rights granted to You subject to the
     terms and conditions of this Public License, which are limited to
     all Copyright and Similar Rights that apply to Your use of the
     Licensed Material and that the Licensor has authority to license.

  h. Licensor means the individual(s) or entity(ies) granting rights
     under this Public License.

  i. Share means to provide material to the public by any means or
     process that requires permission under the Licensed Rights, such
     as reproduction, public display, public performance, distribution,
     dissemination, communication, or importation, and to make material
     available to the public including in ways that members of the
     public may access the material from a place and at a time
     individually chosen by them.

  j. Sui Generis Database Rights means rights other than copyright
     resulting from Directive 96/9/EC of the European Parliament and of
     the Council of 11 March 1996 on the legal protection of databases,
     as amended and/or succeeded, as well as other essentially
     equivalent rights anywhere in the world.

  k. You means the individual or entity exercising the Licensed Rights
     under this Public License. Your has a corresponding meaning.

Section 2 -- Scope.

  a. License grant.

       1. Subject to the terms and conditions of this Public License,
          the Licensor hereby grants You a worldwide, royalty-free,
          non-sublicensable, non-exclusive, irrevocable license to
          exercise the Licensed Rights in the Licensed Material to:

            a. reproduce and Share the Licensed Material, in whole or
               in part; and

            b. produce, reproduce, and Share Adapted Material.

       2. Exceptions and Limitations. For the avoidance of doubt, where
          Exceptions and Limitations apply to Your use, this Public
          License does not apply, and You do not need to comply with
          its terms and conditions.

       3. Term. The term of this Public License is specified in Section
          6(a).

       4. Media and formats; technical modifications allowed. The
          Licensor authorizes You to exercise the Licensed Rights in
          all media and formats whether now known or hereafter created,
          and to make technical modifications necessary to do so. The
          Licensor waives and/or agrees not to assert any right or
          authority to forbid You from making technical modifications
          necessary to exercise the Licensed Rights, including
          technical modifications necessary to circumvent Effective
          Technological Measures. For purposes of this Public License,
          simply making modifications authorized by this Section 2(a)
          (4) never produces Adapted Material.

       5. Downstream recipients.

            a. Offer from the Licensor -- Licensed Material. Every
               recipient of the Licensed Material automatically
               receives an offer from the Licensor to exercise the
               Licensed Rights under the terms and conditions of this
               Public License.

            b. No downstream restrictions. You may not offer or impose
               any additional or different terms or conditions on, or
               apply any Effective Technological Measures to, the
               Licensed Material if doing so restricts exercise of the
               Licensed Rights by any recipient of the Licensed
               Material.

       6. No endorsement. Nothing in this Public License constitutes or
          may be construed as permission to assert or imply that You
          are, or that Your use of the Licensed Material is, connected
          with, or sponsored, endorsed, or granted official status by,
          the Licensor or others designated to receive attribution as
          provided in Section 3(a)(1)(A)(i).

  b. Other rights.

       1. Moral rights, such as the right of integrity, are not
          licensed under this Public License, nor are publicity,
          privacy, and/or other similar personality rights; however, to
          the extent possible, the Licensor waives and/or agrees not to
          assert any such rights held by the Licensor to the limited
          extent necessary to allow You to exercise the Licensed
          Rights, but not otherwise.

       2. Patent and trademark rights are not licensed under this
          Public License.

       3. To the extent possible, the Licensor waives any right to
          collect royalties from You for the exercise of the Licensed
          Rights, whether directly or through a collecting society
          under any voluntary or waivable statutory or compulsory
          licensing scheme. In all other cases the Licensor expressly
          reserves any right to collect such royalties.

Section 3 -- License Conditions.

Your exercise of the Licensed Rights is expressly made subject to the
following conditions.

  a. Attribution.

       1. If You Share the Licensed Material (including in modified
          form), You must:

            a. retain the following if it is supplied by the Licensor
               with the Licensed Material:

                 i. identification of the creator(s) of the Licensed
                    Material and any others designated to receive
                    attribution, in any reasonable manner requested by
                    the Licensor (including by pseudonym if
                    designated);

                ii. a copyright notice;

               iii. a notice that refers to this Public License;

                iv. a notice that refers to the disclaimer of
                    warranties;

                 v. a URI or hyperlink to the Licensed Material to the
                    extent reasonably practicable;

            b. indicate if You modified the Licensed Material and
               retain an indication of any previous modifications; and

            c. indicate the Licensed Material is licensed under this
               Public License, and include the text of, or the URI or
               hyperlink to, this Public License.

       2. You may satisfy the conditions in Section 3(a)(1) in any
          reasonable manner based on the medium, means, and context in
          which You Share the Licensed Material. For example, it may be
          reasonable to satisfy the conditions by providing a URI or
          hyperlink to a resource that includes the required
          information.

       3. If requested by the Licensor, You must remove any of the
          information required by Section 3(a)(1)(A) to the extent
          reasonably practicable.

       4. If You Share Adapted Material You produce, the Adapter's
          License You apply must not prevent recipients of the Adapted
          Material from complying with this Public License.

Section 4 -- Sui Generis Database Rights.

Where the Licensed Rights include Sui Generis Database Rights that
apply to Your use of the Licensed Material:

  a. for the avoidance of doubt, Section 2(a)(1) grants You the right
     to extract, reuse, reproduce, and Share all or a substantial
     portion of the contents of the database;

  b. if You include all or a substantial portion of the database
     contents in a database in which You have Sui Generis Database
     Rights, then the database in which You have Sui Generis Database
     Rights (but not its individual contents) is Adapted Material; and

  c. You must comply with the conditions in Section 3(a) if You Share
     all or a substantial portion of the contents of the database.

For the avoidance of doubt, this Section 4 supplements and does not
replace Your obligations under this Public License where the Licensed
Rights include other Copyright and Similar Rights.

Section 5 -- Disclaimer of Warranties and Limitation of Liability.

  a. UNLESS OTHERWISE SEPARATELY UNDERTAKEN BY THE LICENSOR, TO THE
     EXTENT POSSIBLE, THE LICENSOR OFFERS THE LICENSED MATERIAL AS-IS
     AND AS-AVAILABLE, AND MAKES NO REPRESENTATIONS OR WARRANTIES OF
     ANY KIND CONCERNING THE LICENSED MATERIAL, WHETHER EXPRESS,
     IMPLIED, STATUTORY, OR OTHER. THIS INCLUDES, WITHOUT LIMITATION,
     WARRANTIES OF TITLE, MERCHANTABILITY, FITNESS FOR A PARTICULAR
     PURPOSE, NON-INFRINGEMENT, ABSENCE OF LATENT OR OTHER DEFECTS,
     ACCURACY, OR THE PRESENCE OR ABSENCE OF ERRORS, WHETHER OR NOT
     KNOWN OR DISCOVERABLE. WHERE DISCLAIMERS OF WARRANTIES ARE NOT
     ALLOWED IN FULL OR IN PART, THIS DISCLAIMER MAY NOT APPLY TO YOU.

  b. TO THE EXTENT POSSIBLE, IN NO EVENT WILL THE LICENSOR BE LIABLE
     TO YOU ON ANY LEGAL THEORY (INCLUDING, WITHOUT LIMITATION,
     NEGLIGENCE) OR OTHERWISE FOR ANY DIRECT, SPECIAL, INDIRECT,
     INCIDENTAL, CONSEQUENTIAL, PUNITIVE, EXEMPLARY, OR OTHER LOSSES,
     COSTS, EXPENSES, OR DAMAGES ARISING OUT OF THIS PUBLIC LICENSE OR
     USE OF THE LICENSED MATERIAL, EVEN IF THE LICENSOR HAS BEEN
     ADVISED OF THE POSSIBILITY OF SUCH LOSSES, COSTS, EXPENSES, OR
     DAMAGES. WHERE A LIMITATION OF LIABILITY IS NOT ALLOWED IN FULL OR
     IN PART, THIS LIMITATION MAY NOT APPLY TO YOU.

  c. The disclaimer of warranties and limitation of liability provided
     above shall be interpreted in a manner that, to the extent
     possible, most closely approximates an absolute disclaimer and
     waiver of all liability.

Section 6 -- Term and Termination.

  a. This Public License applies for the term of the Copyright and
     Similar Rights licensed here. However, if You fail to comply with
     this Public License, then Your rights under this Public License
     terminate automatically.

  b. Where Your right to use the Licensed Material has terminated under
     Section 6(a), it reinstates:

       1. automatically as of the date the violation is cured, provided
          it is cured within 30 days of Your discovery of the
          violation; or

       2. upon express reinstatement by the Licensor.

     For the avoidance of doubt, this Section 6(b) does not affect any
     right the Licensor may have to seek remedies for Your violations
     of this Public License.

  c. For the avoidance of doubt, the Licensor may also offer the
     Licensed Material under separate terms or conditions or stop
     distributing the Licensed Material at any time; however, doing so
     will not terminate this Public License.

  d. Sections 1, 5, 6, 7, and 8 survive termination of this Public
     License.

Section 7 -- Other Terms and Conditions.

  a. The Licensor shall not be bound by any additional or different
     terms or conditions communicated by You unless expressly agreed.

  b. Any arrangements, understandings, or agreements regarding the
     Licensed Material not stated herein are separate from and
     independent of the terms and conditions of this Public License.

Section 8 -- Interpretation.

  a. For the avoidance of doubt, this Public License does not, and
     shall not be interpreted to, reduce, limit, restrict, or impose
     conditions on any use of the Licensed Material that could lawfully
     be made without permission under this Public License.

  b. To the extent possible, if any provision of this Public License is
     deemed unenforceable, it shall be automatically reformed to the
     minimum extent necessary to make it enforceable. If the provision
     cannot be reformed, it shall be severed from this Public License
     without affecting the enforceability of the remaining terms and
     conditions.

  c. No term or condition of this Public License will be waived and no
     failure to comply consented to unless expressly agreed to by the
     Licensor.

  d. Nothing in this Public License constitutes or may be interpreted
     as a limitation upon, or waiver of, any privileges and immunities
     that apply to the Licensor or You, including from the legal
     processes of any jurisdiction or authority.

=======================================================================

Creative Commons is not a party to its public
licenses. Notwithstanding, Creative Commons may elect to apply one of
its public licenses to material it publishes and in those instances
will be considered the “Licensor.” The text of the Creative Commons
public licenses is dedicated to the public domain under the CC0 Public
Domain Dedication. Except for the limited purpose of indicating that
material is shared under a Creative Commons public license or as
otherwise permitted by the Creative Commons policies published at
creativecommons.org/policies, Creative Commons does not authorize the
use of the trademark "Creative Commons" or any other trademark or logo
of Creative Commons without its prior written consent including,
without limitation, in connection with any unauthorized modifications
to any of its public licenses or any other arrangements,
understandings, or agreements concerning use of licensed material. For
the avoidance of doubt, this paragraph does not form part of the
public licenses.

Creative Commons may be contacted at creativecommons.org.

========================================================================
chrome-launcher 0.15.2 (Apache-2.0) — https://github.com/GoogleChrome/chrome-launcher/
  Copyright 2014 Google Inc.
chromium-edge-launcher 0.3.0 (Apache-2.0) — https://github.com/cezaraugusto/chromium-edge-launcher/
  Copyright 2014 Google Inc.
exponential-backoff 3.1.3 (Apache-2.0) — https://github.com/coveooss/exponential-backoff
  Copyright 2019 Coveo Solutions Inc.
lighthouse-logger 1.4.2 (Apache-2.0)
  Copyright 2014 Google Inc.
------------------------------------------------------------------------
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

========================================================================
cliui 8.0.1 (ISC) — https://github.com/yargs/cliui
  Copyright (c) 2015, Contributors
electron-to-chromium 1.5.467 (ISC) — https://github.com/Kilian/electron-to-chromium
  Copyright 2018 Kilian Valkhof
hosted-git-info 7.0.2 (ISC) — https://github.com/npm/hosted-git-info
  Copyright (c) 2015, Rebecca Turner
setprototypeof 1.2.0 (ISC) — https://github.com/wesleytodd/setprototypeof
  Copyright (c) 2015, Wes Todd
validate-npm-package-name 5.0.1 (ISC) — https://github.com/npm/validate-npm-package-name
  Copyright (c) 2015, npm, Inc
y18n 5.0.8 (ISC) — https://github.com/yargs/y18n
  Copyright (c) 2015, Contributors
yaml 2.9.1 (ISC) — github:eemeli/yaml
  Copyright Eemeli Aro <eemeli@gmail.com>
yargs-parser 21.1.1 (ISC) — https://github.com/yargs/yargs-parser
  Copyright (c) 2016, Contributors
------------------------------------------------------------------------
Permission to use, copy, modify, and/or distribute this software
for any purpose with or without fee is hereby granted, provided
that the above copyright notice and this permission notice
appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES
OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE
LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

========================================================================
clone 1.0.4 (MIT) — https://github.com/pvorb/node-clone
  Copyright © 2011-2015 Paul Vorbach <paul@vorba.ch>
------------------------------------------------------------------------
Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the “Software”), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

========================================================================
detect-libc 2.1.2 (Apache-2.0) — https://github.com/lovell/detect-libc
  Copyright {yyyy} {name of copyright owner}
------------------------------------------------------------------------
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "{}"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

========================================================================
fb-dotslash 0.5.8 ((MIT OR Apache-2.0)) — https://github.com/facebook/dotslash
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: (MIT OR Apache-2.0). 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
fontfaceobserver 2.3.0 (BSD-2-Clause) — https://github.com/bramstein/fontfaceobserver
  Copyright (c) 2014 - Bram Stein
------------------------------------------------------------------------
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

========================================================================
get-caller-file 2.0.5 (ISC) — https://github.com/stefanpenner/get-caller-file
  Copyright 2018 Stefan Penner
------------------------------------------------------------------------
ISC License (ISC)

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

========================================================================
glob 13.0.6 (BlueOak-1.0.0) — https://github.com/isaacs/node-glob
------------------------------------------------------------------------
All packages under \`src/\` are licensed according to the terms in
their respective \`LICENSE\` or \`LICENSE.md\` files.

The remainder of this project is licensed under the Blue Oak
Model License, as follows:

-----

# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules.  The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice.  If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

***As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim.***

========================================================================
hermes-compiler 250829098.0.17 (MIT) — https://github.com/facebook/hermes
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
hyphenate-style-name 1.1.0 (BSD-3-Clause) — https://github.com/rexxars/hyphenate-style-name
  Copyright (c) 2015, Espen Hovlandsdal
  All rights reserved.
------------------------------------------------------------------------
BSD 3-Clause License

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

========================================================================
ignore 5.3.2 (MIT) — https://github.com/kaelzhang/node-ignore
  Copyright (c) 2013 Kael Zhang <i@kael.me>, contributors
------------------------------------------------------------------------
http://kael.me/

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

========================================================================
jimp-compact 0.16.1 (MIT) — https://github.com/nuxt-community/jimp-compact
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
jsc-safe-url 0.2.4 (0BSD) — https://github.com/robhogan/jsc-safe-url
------------------------------------------------------------------------
Zero-Clause BSD
=============

Permission to use, copy, modify, and/or distribute this software for
any purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED “AS IS” AND THE AUTHOR DISCLAIMS ALL
WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES
OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE
FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY
DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN
AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT
OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

========================================================================
json5 2.2.3 (MIT) — https://github.com/json5/json5
  Copyright (c) 2012-2018 Aseem Kishore, and [others].
------------------------------------------------------------------------
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

[others]: https://github.com/json5/json5/contributors

========================================================================
lightningcss 1.33.0 (MPL-2.0) — https://github.com/parcel-bundler/lightningcss
lightningcss-win32-x64-msvc 1.33.0 (MPL-2.0) — https://github.com/parcel-bundler/lightningcss
------------------------------------------------------------------------
Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
means each individual or legal entity that creates, contributes to
the creation of, or owns Covered Software.

1.2. "Contributor Version"
means the combination of the Contributions of others (if any) used
by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
means Covered Software of a particular Contributor.

1.4. "Covered Software"
means Source Code Form to which the initial Contributor has attached
the notice in Exhibit A, the Executable Form of such Source Code
Form, and Modifications of such Source Code Form, in each case
including portions thereof.

1.5. "Incompatible With Secondary Licenses"
means

(a) that the initial Contributor has attached the notice described
in Exhibit B to the Covered Software; or

(b) that the Covered Software was made available under the terms of
version 1.1 or earlier of the License, but not also under the
terms of a Secondary License.

1.6. "Executable Form"
means any form of the work other than Source Code Form.

1.7. "Larger Work"
means a work that combines Covered Software with other material, in
a separate file or files, that is not Covered Software.

1.8. "License"
means this document.

1.9. "Licensable"
means having the right to grant, to the maximum extent possible,
whether at the time of the initial grant or subsequently, any and
all of the rights conveyed by this License.

1.10. "Modifications"
means any of the following:

(a) any file in Source Code Form that results from an addition to,
deletion from, or modification of the contents of Covered
Software; or

(b) any new file in Source Code Form that contains any Covered
Software.

1.11. "Patent Claims" of a Contributor
means any patent claim(s), including without limitation, method,
process, and apparatus claims, in any patent Licensable by such
Contributor that would be infringed, but for the grant of the
License, by the making, using, selling, offering for sale, having
made, import, or transfer of either its Contributions or its
Contributor Version.

1.12. "Secondary License"
means either the GNU General Public License, Version 2.0, the GNU
Lesser General Public License, Version 2.1, the GNU Affero General
Public License, Version 3.0, or any later versions of those
licenses.

1.13. "Source Code Form"
means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
means an individual or a legal entity exercising rights under this
License. For legal entities, "You" includes any entity that
controls, is controlled by, or is under common control with You. For
purposes of this definition, "control" means (a) the power, direct
or indirect, to cause the direction or management of such entity,
whether by contract or otherwise, or (b) ownership of more than
fifty percent (50%) of the outstanding shares or beneficial
ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
Licensable by such Contributor to use, reproduce, make available,
modify, display, perform, distribute, and otherwise exploit its
Contributions, either on an unmodified basis, with Modifications, or
as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
for sale, have made, import, and otherwise transfer either its
Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
or

(b) for infringements caused by: (i) Your and any other third party's
modifications of Covered Software, or (ii) the combination of its
Contributions with other software (except as part of its Contributor
Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
Form, as described in Section 3.1, and You must inform recipients of
the Executable Form how they can obtain a copy of such Source Code
Form by reasonable means in a timely manner, at a charge no more
than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
License, or sublicense it under different terms, provided that the
license for the Executable Form does not attempt to limit or alter
the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.

************************************************************************
* *
* 6. Disclaimer of Warranty *
* ------------------------- *
* *
* Covered Software is provided under this License on an "as is" *
* basis, without warranty of any kind, either expressed, implied, or *
* statutory, including, without limitation, warranties that the *
* Covered Software is free of defects, merchantable, fit for a *
* particular purpose or non-infringing. The entire risk as to the *
* quality and performance of the Covered Software is with You. *
* Should any Covered Software prove defective in any respect, You *
* (not any Contributor) assume the cost of any necessary servicing, *
* repair, or correction. This disclaimer of warranty constitutes an *
* essential part of this License. No use of any Covered Software is *
* authorized under this License except under this disclaimer. *
* *
************************************************************************

************************************************************************
* *
* 7. Limitation of Liability *
* -------------------------- *
* *
* Under no circumstances and under no legal theory, whether tort *
* (including negligence), contract, or otherwise, shall any *
* Contributor, or anyone who distributes Covered Software as *
* permitted above, be liable to You for any direct, indirect, *
* special, incidental, or consequential damages of any character *
* including, without limitation, damages for lost profits, loss of *
* goodwill, work stoppage, computer failure or malfunction, or any *
* and all other commercial damages or losses, even if such party *
* shall have been informed of the possibility of such damages. This *
* limitation of liability shall not apply to liability for death or *
* personal injury resulting from such party's negligence to the *
* extent applicable law prohibits such limitation. Some *
* jurisdictions do not allow the exclusion or limitation of *
* incidental or consequential damages, so this exclusion and *
* limitation may not apply to You. *
* *
************************************************************************

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

This Source Code Form is "Incompatible With Secondary Licenses", as
defined by the Mozilla Public License, v. 2.0.

========================================================================
lightningcss-android-arm64 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-darwin-arm64 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-darwin-x64 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-freebsd-x64 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-linux-arm-gnueabihf 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-linux-arm64-gnu 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-linux-arm64-musl 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-linux-x64-gnu 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-linux-x64-musl 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lightningcss-win32-arm64-msvc 1.33.0 (MPL-2.0)
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MPL-2.0. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
lodash.debounce 4.0.8 (MIT) — https://github.com/lodash/lodash
  Copyright jQuery Foundation and other contributors <https://jquery.org/>
  Copyright and related rights for sample code are waived via CC0. Sample
lodash.throttle 4.1.1 (MIT) — https://github.com/lodash/lodash
  Copyright jQuery Foundation and other contributors <https://jquery.org/>
  Copyright and related rights for sample code are waived via CC0. Sample
------------------------------------------------------------------------
Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

====

code is defined as all source code displayed within the prose of the
documentation.

CC0: http://creativecommons.org/publicdomain/zero/1.0/

====

Files located in the node_modules and vendor directories are externally
maintained libraries used by this software which have their own
licenses; we recommend you read them, as their terms may differ from the
terms above.

========================================================================
lru-cache 11.5.3 (BlueOak-1.0.0) — https://github.com/isaacs/node-lru-cache
minipass 7.1.3 (BlueOak-1.0.0) — https://github.com/isaacs/minipass
path-scurry 2.0.2 (BlueOak-1.0.0) — https://github.com/isaacs/path-scurry
sax 1.6.1 (BlueOak-1.0.0) — https://github.com/isaacs/sax-js
------------------------------------------------------------------------
# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules.  The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice.  If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

***As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim.***

========================================================================
makeerror 1.0.12 (BSD-3-Clause) — https://github.com/daaku/nodejs-makeerror
  Copyright (c) 2014, Naitik Shah. All rights reserved.
tmpl 1.0.5 (BSD-3-Clause) — https://github.com/daaku/nodejs-tmpl
  Copyright (c) 2014, Naitik Shah. All rights reserved.
------------------------------------------------------------------------
BSD License

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

 * Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

 * Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

 * Neither the name Naitik Shah nor the names of its contributors may be used to
   endorse or promote products derived from this software without specific
   prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

========================================================================
marky 1.3.0 (Apache-2.0) — https://github.com/nolanlawson/marky
  Copyright 2016 Nolan Lawson
------------------------------------------------------------------------
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

    "License" shall mean the terms and conditions for use, reproduction, and
    distribution as defined by Sections 1 through 9 of this document.

    "Licensor" shall mean the copyright owner or entity authorized by the
    copyright owner that is granting the License.

    "Legal Entity" shall mean the union of the acting entity and all other
    entities that control, are controlled by, or are under common control with
    that entity. For the purposes of this definition, "control" means (i) the
    power, direct or indirect, to cause the direction or management of such
    entity, whether by contract or otherwise, or (ii) ownership of
    fifty percent (50%) or more of the outstanding shares, or (iii) beneficial
    ownership of such entity.

    "You" (or "Your") shall mean an individual or Legal Entity exercising
    permissions granted by this License.

    "Source" form shall mean the preferred form for making modifications,
    including but not limited to software source code, documentation source,
    and configuration files.

    "Object" form shall mean any form resulting from mechanical transformation
    or translation of a Source form, including but not limited to compiled
    object code, generated documentation, and conversions to
    other media types.

    "Work" shall mean the work of authorship, whether in Source or Object
    form, made available under the License, as indicated by a copyright notice
    that is included in or attached to the work (an example is provided in the
    Appendix below).

    "Derivative Works" shall mean any work, whether in Source or Object form,
    that is based on (or derived from) the Work and for which the editorial
    revisions, annotations, elaborations, or other modifications represent,
    as a whole, an original work of authorship. For the purposes of this
    License, Derivative Works shall not include works that remain separable
    from, or merely link (or bind by name) to the interfaces of, the Work and
    Derivative Works thereof.

    "Contribution" shall mean any work of authorship, including the original
    version of the Work and any modifications or additions to that Work or
    Derivative Works thereof, that is intentionally submitted to Licensor for
    inclusion in the Work by the copyright owner or by an individual or
    Legal Entity authorized to submit on behalf of the copyright owner.
    For the purposes of this definition, "submitted" means any form of
    electronic, verbal, or written communication sent to the Licensor or its
    representatives, including but not limited to communication on electronic
    mailing lists, source code control systems, and issue tracking systems
    that are managed by, or on behalf of, the Licensor for the purpose of
    discussing and improving the Work, but excluding communication that is
    conspicuously marked or otherwise designated in writing by the copyright
    owner as "Not a Contribution."

    "Contributor" shall mean Licensor and any individual or Legal Entity on
    behalf of whom a Contribution has been received by Licensor and
    subsequently incorporated within the Work.

2. Grant of Copyright License.

    Subject to the terms and conditions of this License, each Contributor
    hereby grants to You a perpetual, worldwide, non-exclusive, no-charge,
    royalty-free, irrevocable copyright license to reproduce, prepare
    Derivative Works of, publicly display, publicly perform, sublicense,
    and distribute the Work and such Derivative Works in
    Source or Object form.

3. Grant of Patent License.

    Subject to the terms and conditions of this License, each Contributor
    hereby grants to You a perpetual, worldwide, non-exclusive, no-charge,
    royalty-free, irrevocable (except as stated in this section) patent
    license to make, have made, use, offer to sell, sell, import, and
    otherwise transfer the Work, where such license applies only to those
    patent claims licensable by such Contributor that are necessarily
    infringed by their Contribution(s) alone or by combination of their
    Contribution(s) with the Work to which such Contribution(s) was submitted.
    If You institute patent litigation against any entity (including a
    cross-claim or counterclaim in a lawsuit) alleging that the Work or a
    Contribution incorporated within the Work constitutes direct or
    contributory patent infringement, then any patent licenses granted to
    You under this License for that Work shall terminate as of the date such
    litigation is filed.

4. Redistribution.

    You may reproduce and distribute copies of the Work or Derivative Works
    thereof in any medium, with or without modifications, and in Source or
    Object form, provided that You meet the following conditions:

    1. You must give any other recipients of the Work or Derivative Works a
    copy of this License; and

    2. You must cause any modified files to carry prominent notices stating
    that You changed the files; and

    3. You must retain, in the Source form of any Derivative Works that You
    distribute, all copyright, patent, trademark, and attribution notices from
    the Source form of the Work, excluding those notices that do not pertain
    to any part of the Derivative Works; and

    4. If the Work includes a "NOTICE" text file as part of its distribution,
    then any Derivative Works that You distribute must include a readable copy
    of the attribution notices contained within such NOTICE file, excluding
    those notices that do not pertain to any part of the Derivative Works,
    in at least one of the following places: within a NOTICE text file
    distributed as part of the Derivative Works; within the Source form or
    documentation, if provided along with the Derivative Works; or, within a
    display generated by the Derivative Works, if and wherever such
    third-party notices normally appear. The contents of the NOTICE file are
    for informational purposes only and do not modify the License.
    You may add Your own attribution notices within Derivative Works that You
    distribute, alongside or as an addendum to the NOTICE text from the Work,
    provided that such additional attribution notices cannot be construed
    as modifying the License.

    You may add Your own copyright statement to Your modifications and may
    provide additional or different license terms and conditions for use,
    reproduction, or distribution of Your modifications, or for any such
    Derivative Works as a whole, provided Your use, reproduction, and
    distribution of the Work otherwise complies with the conditions
    stated in this License.

5. Submission of Contributions.

    Unless You explicitly state otherwise, any Contribution intentionally
    submitted for inclusion in the Work by You to the Licensor shall be under
    the terms and conditions of this License, without any additional
    terms or conditions. Notwithstanding the above, nothing herein shall
    supersede or modify the terms of any separate license agreement you may
    have executed with Licensor regarding such Contributions.

6. Trademarks.

    This License does not grant permission to use the trade names, trademarks,
    service marks, or product names of the Licensor, except as required for
    reasonable and customary use in describing the origin of the Work and
    reproducing the content of the NOTICE file.

7. Disclaimer of Warranty.

    Unless required by applicable law or agreed to in writing, Licensor
    provides the Work (and each Contributor provides its Contributions)
    on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
    either express or implied, including, without limitation, any warranties
    or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS
    FOR A PARTICULAR PURPOSE. You are solely responsible for determining the
    appropriateness of using or redistributing the Work and assume any risks
    associated with Your exercise of permissions under this License.

8. Limitation of Liability.

    In no event and under no legal theory, whether in tort
    (including negligence), contract, or otherwise, unless required by
    applicable law (such as deliberate and grossly negligent acts) or agreed
    to in writing, shall any Contributor be liable to You for damages,
    including any direct, indirect, special, incidental, or consequential
    damages of any character arising as a result of this License or out of
    the use or inability to use the Work (including but not limited to damages
    for loss of goodwill, work stoppage, computer failure or malfunction,
    or any and all other commercial damages or losses), even if such
    Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability.

    While redistributing the Work or Derivative Works thereof, You may choose
    to offer, and charge a fee for, acceptance of support, warranty,
    indemnity, or other liability obligations and/or rights consistent with
    this License. However, in accepting such obligations, You may act only
    on Your own behalf and on Your sole responsibility, not on behalf of any
    other Contributor, and only if You agree to indemnify, defend, and hold
    each Contributor harmless for any liability incurred by, or claims
    asserted against, such Contributor by reason of your accepting any such
    warranty or additional liability.

END OF TERMS AND CONDITIONS

APPENDIX: How to apply the Apache License to your work

    To apply the Apache License to your work, attach the following boilerplate
    notice, with the fields enclosed by brackets "[]" replaced with your own
    identifying information. (Don't include the brackets!) The text should be
    enclosed in the appropriate comment syntax for the file format. We also
    recommend that a file or class name and description of purpose be included
    on the same "printed page" as the copyright notice for easier
    identification within third-party archives.

        Licensed under the Apache License, Version 2.0 (the "License");
        you may not use this file except in compliance with the License.
        You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

        Unless required by applicable law or agreed to in writing, software
        distributed under the License is distributed on an "AS IS" BASIS,
        WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
        or implied. See the License for the specific language governing
        permissions and limitations under the License.

========================================================================
metro 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-babel-transformer 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-cache 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-cache-key 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-config 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-core 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-file-map 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-minify-terser 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-resolver 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-runtime 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-source-map 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-symbolicate 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-transform-plugins 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
metro-transform-worker 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
minimatch 10.2.6 (BlueOak-1.0.0) — https://github.com/isaacs/minimatch
------------------------------------------------------------------------
# Blue Oak Model License

Version 1.0.0

## Purpose

This license gives everyone as much permission to work with
this software as possible, while protecting contributors
from liability.

## Acceptance

In order to receive this license, you must agree to its
rules. The rules of this license are both obligations
under that agreement and conditions to your license.
You must not do anything with this software that triggers
a rule that you cannot or will not follow.

## Copyright

Each contributor licenses you to do everything with this
software that would otherwise infringe that contributor's
copyright in it.

## Notices

You must ensure that everyone who gets a copy of
any part of this software from you, with or without
changes, also gets the text of this license or a link to
<https://blueoakcouncil.org/license/1.0.0>.

## Excuse

If anyone notifies you in writing that you have not
complied with [Notices](#notices), you can keep your
license by taking all practical steps to comply within 30
days after the notice. If you do not do so, your license
ends immediately.

## Patent

Each contributor licenses you to do everything with this
software that would otherwise infringe any patent claims
they can license or become able to license.

## Reliability

No contributor can revoke this license.

## No Liability

**_As far as the law allows, this software comes as is,
without any warranty or condition, and no contributor
will be liable to anyone for any damages related to this
software or this license, under any kind of legal claim._**

========================================================================
mkdirp 1.0.4 (MIT) — https://github.com/isaacs/node-mkdirp
  Copyright James Halliday (mail@substack.net) and Isaac Z. Schlueter (i@izs.me)
------------------------------------------------------------------------
This project is free software released under the MIT license:

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

========================================================================
node-forge 1.4.2 ((BSD-3-Clause OR GPL-2.0)) — https://github.com/digitalbazaar/forge
  Copyright (c) 2010, Digital Bazaar, Inc.
  All rights reserved.
  Copyright (C) 1989, 1991 Free Software Foundation, Inc.
------------------------------------------------------------------------
You may use the Forge project under the terms of either the BSD License or the
GNU General Public License (GPL) Version 2.

The BSD License is recommended for most projects. It is simple and easy to
understand and it places almost no restrictions on what you can do with the
Forge project.

If the GPL suits your project better you are also free to use Forge under
that license.

You don't have to do anything special to choose one license or the other and
you don't have to notify anyone which license you are using. You are free to
use this project in commercial projects as long as the copyright header is
left intact.

If you are a commercial entity and use this set of libraries in your
commercial software then reasonable payment to Digital Bazaar, if you can
afford it, is not required but is expected and would be appreciated. If this
library saves you time, then it's saving you money. The cost of developing
the Forge software was on the order of several hundred hours and tens of
thousands of dollars. We are attempting to strike a balance between helping
the development community while not being taken advantage of by lucrative
commercial entities for our efforts.

-------------------------------------------------------------------------------
New BSD License (3-clause)

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:
    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.
    * Neither the name of Digital Bazaar, Inc. nor the
      names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL DIGITAL BAZAAR BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

-------------------------------------------------------------------------------
        GNU GENERAL PUBLIC LICENSE
           Version 2, June 1991

 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301  USA
 Everyone is permitted to copy and distribute verbatim copies
 of this license document, but changing it is not allowed.

          Preamble

  The licenses for most software are designed to take away your
freedom to share and change it.  By contrast, the GNU General Public
License is intended to guarantee your freedom to share and change free
software--to make sure the software is free for all its users.  This
General Public License applies to most of the Free Software
Foundation's software and to any other program whose authors commit to
using it.  (Some other Free Software Foundation software is covered by
the GNU Lesser General Public License instead.)  You can apply it to
your programs, too.

  When we speak of free software, we are referring to freedom, not
price.  Our General Public Licenses are designed to make sure that you
have the freedom to distribute copies of free software (and charge for
this service if you wish), that you receive source code or can get it
if you want it, that you can change the software or use pieces of it
in new free programs; and that you know you can do these things.

  To protect your rights, we need to make restrictions that forbid
anyone to deny you these rights or to ask you to surrender the rights.
These restrictions translate to certain responsibilities for you if you
distribute copies of the software, or if you modify it.

  For example, if you distribute copies of such a program, whether
gratis or for a fee, you must give the recipients all the rights that
you have.  You must make sure that they, too, receive or can get the
source code.  And you must show them these terms so they know their
rights.

  We protect your rights with two steps: (1) copyright the software, and
(2) offer you this license which gives you legal permission to copy,
distribute and/or modify the software.

  Also, for each author's protection and ours, we want to make certain
that everyone understands that there is no warranty for this free
software.  If the software is modified by someone else and passed on, we
want its recipients to know that what they have is not the original, so
that any problems introduced by others will not reflect on the original
authors' reputations.

  Finally, any free program is threatened constantly by software
patents.  We wish to avoid the danger that redistributors of a free
program will individually obtain patent licenses, in effect making the
program proprietary.  To prevent this, we have made it clear that any
patent must be licensed for everyone's free use or not licensed at all.

  The precise terms and conditions for copying, distribution and
modification follow.

        GNU GENERAL PUBLIC LICENSE
   TERMS AND CONDITIONS FOR COPYING, DISTRIBUTION AND MODIFICATION

  0. This License applies to any program or other work which contains
a notice placed by the copyright holder saying it may be distributed
under the terms of this General Public License.  The "Program", below,
refers to any such program or work, and a "work based on the Program"
means either the Program or any derivative work under copyright law:
that is to say, a work containing the Program or a portion of it,
either verbatim or with modifications and/or translated into another
language.  (Hereinafter, translation is included without limitation in
the term "modification".)  Each licensee is addressed as "you".

Activities other than copying, distribution and modification are not
covered by this License; they are outside its scope.  The act of
running the Program is not restricted, and the output from the Program
is covered only if its contents constitute a work based on the
Program (independent of having been made by running the Program).
Whether that is true depends on what the Program does.

  1. You may copy and distribute verbatim copies of the Program's
source code as you receive it, in any medium, provided that you
conspicuously and appropriately publish on each copy an appropriate
copyright notice and disclaimer of warranty; keep intact all the
notices that refer to this License and to the absence of any warranty;
and give any other recipients of the Program a copy of this License
along with the Program.

You may charge a fee for the physical act of transferring a copy, and
you may at your option offer warranty protection in exchange for a fee.

  2. You may modify your copy or copies of the Program or any portion
of it, thus forming a work based on the Program, and copy and
distribute such modifications or work under the terms of Section 1
above, provided that you also meet all of these conditions:

    a) You must cause the modified files to carry prominent notices
    stating that you changed the files and the date of any change.

    b) You must cause any work that you distribute or publish, that in
    whole or in part contains or is derived from the Program or any
    part thereof, to be licensed as a whole at no charge to all third
    parties under the terms of this License.

    c) If the modified program normally reads commands interactively
    when run, you must cause it, when started running for such
    interactive use in the most ordinary way, to print or display an
    announcement including an appropriate copyright notice and a
    notice that there is no warranty (or else, saying that you provide
    a warranty) and that users may redistribute the program under
    these conditions, and telling the user how to view a copy of this
    License.  (Exception: if the Program itself is interactive but
    does not normally print such an announcement, your work based on
    the Program is not required to print an announcement.)

These requirements apply to the modified work as a whole.  If
identifiable sections of that work are not derived from the Program,
and can be reasonably considered independent and separate works in
themselves, then this License, and its terms, do not apply to those
sections when you distribute them as separate works.  But when you
distribute the same sections as part of a whole which is a work based
on the Program, the distribution of the whole must be on the terms of
this License, whose permissions for other licensees extend to the
entire whole, and thus to each and every part regardless of who wrote it.

Thus, it is not the intent of this section to claim rights or contest
your rights to work written entirely by you; rather, the intent is to
exercise the right to control the distribution of derivative or
collective works based on the Program.

In addition, mere aggregation of another work not based on the Program
with the Program (or with a work based on the Program) on a volume of
a storage or distribution medium does not bring the other work under
the scope of this License.

  3. You may copy and distribute the Program (or a work based on it,
under Section 2) in object code or executable form under the terms of
Sections 1 and 2 above provided that you also do one of the following:

    a) Accompany it with the complete corresponding machine-readable
    source code, which must be distributed under the terms of Sections
    1 and 2 above on a medium customarily used for software interchange; or,

    b) Accompany it with a written offer, valid for at least three
    years, to give any third party, for a charge no more than your
    cost of physically performing source distribution, a complete
    machine-readable copy of the corresponding source code, to be
    distributed under the terms of Sections 1 and 2 above on a medium
    customarily used for software interchange; or,

    c) Accompany it with the information you received as to the offer
    to distribute corresponding source code.  (This alternative is
    allowed only for noncommercial distribution and only if you
    received the program in object code or executable form with such
    an offer, in accord with Subsection b above.)

The source code for a work means the preferred form of the work for
making modifications to it.  For an executable work, complete source
code means all the source code for all modules it contains, plus any
associated interface definition files, plus the scripts used to
control compilation and installation of the executable.  However, as a
special exception, the source code distributed need not include
anything that is normally distributed (in either source or binary
form) with the major components (compiler, kernel, and so on) of the
operating system on which the executable runs, unless that component
itself accompanies the executable.

If distribution of executable or object code is made by offering
access to copy from a designated place, then offering equivalent
access to copy the source code from the same place counts as
distribution of the source code, even though third parties are not
compelled to copy the source along with the object code.

  4. You may not copy, modify, sublicense, or distribute the Program
except as expressly provided under this License.  Any attempt
otherwise to copy, modify, sublicense or distribute the Program is
void, and will automatically terminate your rights under this License.
However, parties who have received copies, or rights, from you under
this License will not have their licenses terminated so long as such
parties remain in full compliance.

  5. You are not required to accept this License, since you have not
signed it.  However, nothing else grants you permission to modify or
distribute the Program or its derivative works.  These actions are
prohibited by law if you do not accept this License.  Therefore, by
modifying or distributing the Program (or any work based on the
Program), you indicate your acceptance of this License to do so, and
all its terms and conditions for copying, distributing or modifying
the Program or works based on it.

  6. Each time you redistribute the Program (or any work based on the
Program), the recipient automatically receives a license from the
original licensor to copy, distribute or modify the Program subject to
these terms and conditions.  You may not impose any further
restrictions on the recipients' exercise of the rights granted herein.
You are not responsible for enforcing compliance by third parties to
this License.

  7. If, as a consequence of a court judgment or allegation of patent
infringement or for any other reason (not limited to patent issues),
conditions are imposed on you (whether by court order, agreement or
otherwise) that contradict the conditions of this License, they do not
excuse you from the conditions of this License.  If you cannot
distribute so as to satisfy simultaneously your obligations under this
License and any other pertinent obligations, then as a consequence you
may not distribute the Program at all.  For example, if a patent
license would not permit royalty-free redistribution of the Program by
all those who receive copies directly or indirectly through you, then
the only way you could satisfy both it and this License would be to
refrain entirely from distribution of the Program.

If any portion of this section is held invalid or unenforceable under
any particular circumstance, the balance of the section is intended to
apply and the section as a whole is intended to apply in other
circumstances.

It is not the purpose of this section to induce you to infringe any
patents or other property right claims or to contest validity of any
such claims; this section has the sole purpose of protecting the
integrity of the free software distribution system, which is
implemented by public license practices.  Many people have made
generous contributions to the wide range of software distributed
through that system in reliance on consistent application of that
system; it is up to the author/donor to decide if he or she is willing
to distribute software through any other system and a licensee cannot
impose that choice.

This section is intended to make thoroughly clear what is believed to
be a consequence of the rest of this License.

  8. If the distribution and/or use of the Program is restricted in
certain countries either by patents or by copyrighted interfaces, the
original copyright holder who places the Program under this License
may add an explicit geographical distribution limitation excluding
those countries, so that distribution is permitted only in or among
countries not thus excluded.  In such case, this License incorporates
the limitation as if written in the body of this License.

  9. The Free Software Foundation may publish revised and/or new versions
of the General Public License from time to time.  Such new versions will
be similar in spirit to the present version, but may differ in detail to
address new problems or concerns.

Each version is given a distinguishing version number.  If the Program
specifies a version number of this License which applies to it and "any
later version", you have the option of following the terms and conditions
either of that version or of any later version published by the Free
Software Foundation.  If the Program does not specify a version number of
this License, you may choose any version ever published by the Free Software
Foundation.

  10. If you wish to incorporate parts of the Program into other free
programs whose distribution conditions are different, write to the author
to ask for permission.  For software which is copyrighted by the Free
Software Foundation, write to the Free Software Foundation; we sometimes
make exceptions for this.  Our decision will be guided by the two goals
of preserving the free status of all derivatives of our free software and
of promoting the sharing and reuse of software generally.

          NO WARRANTY

  11. BECAUSE THE PROGRAM IS LICENSED FREE OF CHARGE, THERE IS NO WARRANTY
FOR THE PROGRAM, TO THE EXTENT PERMITTED BY APPLICABLE LAW.  EXCEPT WHEN
OTHERWISE STATED IN WRITING THE COPYRIGHT HOLDERS AND/OR OTHER PARTIES
PROVIDE THE PROGRAM "AS IS" WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESSED
OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.  THE ENTIRE RISK AS
TO THE QUALITY AND PERFORMANCE OF THE PROGRAM IS WITH YOU.  SHOULD THE
PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF ALL NECESSARY SERVICING,
REPAIR OR CORRECTION.

  12. IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING
WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MAY MODIFY AND/OR
REDISTRIBUTE THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES,
INCLUDING ANY GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING
OUT OF THE USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED
TO LOSS OF DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY
YOU OR THIRD PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER
PROGRAMS), EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE
POSSIBILITY OF SUCH DAMAGES.

========================================================================
node-releases 2.0.60 (MIT) — https://github.com/chicoxyzzy/node-releases
  Copyright (c) 2017 Sergey Rubanov (https://github.com/chicoxyzzy)
shell-quote 1.12.0 (MIT) — http://github.com/ljharb/shell-quote
  Copyright (c) 2013 James Halliday (mail@substack.net)
------------------------------------------------------------------------
The MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

========================================================================
ob1 0.84.5 (MIT) — https://github.com/react/metro
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
react-devtools-core 6.1.5 (MIT) — https://github.com/facebook/react
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
regjsparser 0.13.4 (BSD-2-Clause) — https://github.com/jviereck/regjsparser
  Copyright (c) Julian Viereck and Contributors, All Rights Reserved.
------------------------------------------------------------------------
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.
  * Redistributions in binary form must reproduce the above copyright
    notice, this list of conditions and the following disclaimer in the
    documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

========================================================================
resolve-workspace-root 2.0.1 (MIT) — https://github.com/byCedric/resolve-workspace-root
  Copyright (c) 2024-present Cedric van Putten <me@cedric.dev>
------------------------------------------------------------------------
# The MIT License (MIT)

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
> THE SOFTWARE.

========================================================================
source-map 0.5.7 (BSD-3-Clause) — http://github.com/mozilla/source-map
  Copyright (c) 2009-2011, Mozilla Foundation and contributors
  All rights reserved.
source-map 0.6.1 (BSD-3-Clause) — http://github.com/mozilla/source-map
  Copyright (c) 2009-2011, Mozilla Foundation and contributors
  All rights reserved.
source-map-js 1.2.2 (BSD-3-Clause) — https://github.com/7rulnik/source-map-js
  Copyright (c) 2009-2011, Mozilla Foundation and contributors
  All rights reserved.
------------------------------------------------------------------------
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the names of the Mozilla Foundation nor the names of project
  contributors may be used to endorse or promote products derived from this
  software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

========================================================================
stream-buffers 2.2.0 (Unlicense) — https://github.com/samcday/node-stream-buffer
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: Unlicense. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
structured-headers 0.4.1 (MIT) — https://github.com/evert/structured-header
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
terser 5.51.2 (BSD-2-Clause) — https://github.com/terser/terser
  Copyright 2012-2018 (c) Mihai Bazon <mihai.bazon@gmail.com>
------------------------------------------------------------------------
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

    * Redistributions of source code must retain the above
      copyright notice, this list of conditions and the following
      disclaimer.

    * Redistributions in binary form must reproduce the above
      copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials
      provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDER “AS IS” AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY,
OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO,
PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR
PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF
THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF
SUCH DAMAGE.

========================================================================
tr46 0.0.3 (MIT) — https://github.com/Sebmaster/tr46.js
------------------------------------------------------------------------
패키지에 라이선스 전문이 들어 있지 않습니다. 라이선스: MIT. 전문은 위 저장소 주소에서 볼 수 있습니다.

========================================================================
walker 1.0.8 (Apache-2.0) — https://github.com/daaku/nodejs-walker
  Copyright 2013 Naitik Shah
------------------------------------------------------------------------
Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

  http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.

========================================================================
wcwidth 1.0.1 (MIT) — https://github.com/timoxley/wcwidth
  Copyright (C) 2012 by Jun Woong.
------------------------------------------------------------------------
wcwidth.js: JavaScript Portng of Markus Kuhn's wcwidth() Implementation
=======================================================================

This package is a JavaScript porting of \`wcwidth()\` implementation
[by Markus Kuhn](http://www.cl.cam.ac.uk/~mgk25/ucs/wcwidth.c).

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THIS SOFTWARE IS PROVIDED \`\`AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES,
INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE AUTHOR
OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO,
PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR
BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER
IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.

========================================================================
webidl-conversions 3.0.1 (BSD-2-Clause) — https://github.com/jsdom/webidl-conversions
  Copyright (c) 2014, Domenic Denicola
  All rights reserved.
------------------------------------------------------------------------
# The BSD 2-Clause License

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
`
