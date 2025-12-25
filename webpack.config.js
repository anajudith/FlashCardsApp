const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Adiciona o alias para 'react-native'
  if (!config.resolve) {
    config.resolve = {};
  }
  if (!config.resolve.alias) {
    config.resolve.alias = {};
  }
  config.resolve.alias['react-native$'] = 'react-native-web';

  // Adiciona uma regra para lidar com as fontes dos ícones.
  // Esta é a configuração padrão para garantir que as fontes sejam
  // copiadas para o diretório de build e servidas corretamente.
  config.module.rules.push({
    test: /\.(woff|woff2|eot|ttf|otf)$/,
    loader: 'file-loader',
    options: {
      name: '[name].[ext]',
      outputPath: 'assets/fonts/', // As fontes serão colocadas em /assets/fonts no build final
      publicPath: url => `../assets/fonts/${url}`
    },
  });

  return config;
};
