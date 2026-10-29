// 저장소 루트의 shared/ (데스크톱 앱과 같이 쓰는 코드)를 번들에 포함한다 (LMS Dash mobile 과 같음)
const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, '../shared')]
module.exports = config
