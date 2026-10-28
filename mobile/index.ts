// React Native 의 URL 은 searchParams 등이 빠져 있어서 shared/ 의 주소 다루기가 동작하도록 채운다
import 'react-native-url-polyfill/auto'
import { registerRootComponent } from 'expo'

import App from './src/App'

registerRootComponent(App)
