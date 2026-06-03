const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Add web to supported platforms
config.resolver.platforms = ['ios', 'android', 'web'];

// Alias react-native → react-native-web when bundling for web
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // Map react-native to react-native-web
    if (moduleName === 'react-native') {
      return {
        filePath: path.resolve(__dirname, 'node_modules/react-native-web/dist/cjs/index.js'),
        type: 'sourceFile',
      };
    }
    // Map react-native/* subpaths
    if (moduleName.startsWith('react-native/')) {
      const subPath = moduleName.replace('react-native/', '');
      const webPath = path.resolve(__dirname, 'node_modules/react-native-web/dist/cjs', subPath);
      const fs = require('fs');
      if (fs.existsSync(webPath + '.js')) {
        return { filePath: webPath + '.js', type: 'sourceFile' };
      }
      if (fs.existsSync(webPath + '/index.js')) {
        return { filePath: webPath + '/index.js', type: 'sourceFile' };
      }
    }
  }

  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
