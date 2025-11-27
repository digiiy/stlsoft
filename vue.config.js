const { defineConfig } = require('@vue/cli-service');
const path = require("path");
const TerserPlugin = require('terser-webpack-plugin');
//const CopyWebpackPlugin = require('copy-webpack-plugin');
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

if(process.env.NODE_ENV !== 'production') {
    module.exports = defineConfig({
        transpileDependencies: true
        , publicPath: process.env.CONTEXT_PATH  //정적자원 요청경로
        , outputDir: path.resolve(__dirname, "./static") // npm run build 타겟 디렉토리
        , configureWebpack: {
			plugins: [
                new BundleAnalyzerPlugin(),
                /*
				new CopyWebpackPlugin({
					patterns: [
						{
							from: path.resolve(__dirname, './src/assets/css/print.css')
							, to: path.resolve(__dirname, "../backend/src/main/resources/static/css/print.css")
						},
					],
				}),
                */
			],
        }
        // npm run serve 개발 진행시에 포트가 다르기때문에 프록시 설정
        , devServer: {
			historyApiFallback: true,
			proxy: 'http://localhost:5678'
        }
    })
} else {    //운영배포 설정
    module.exports = defineConfig({
        transpileDependencies: true
        , publicPath: process.env.CONTEXT_PATH  //정적자원 요청경로
        , outputDir: path.resolve(__dirname, "./static") // npm run build 타겟 디렉토리
        , productionSourceMap: false
        , configureWebpack: {
            optimization: {
				minimizer: [new TerserPlugin()] // js minify
            },
			plugins: [
                new BundleAnalyzerPlugin(),
                /*
				new CopyWebpackPlugin({
					patterns: [
						{
							from: path.resolve(__dirname, './src/assets/css/print.css')
							, to: path.resolve(__dirname, "../backend/src/main/resources/static/css/print.css")
						},
					],
				}),
                */
			],
            output: { // 빌드시마다 js파일명 변경
                filename: 'js/[name].js'
                , chunkFilename: 'js/[id].js'
            },
        }
        , css: {
            extract: { 
                ignoreOrder: true
                , filename: 'css/[name].css'
                , chunkFilename: 'css/[name].css'
            }
        }
    })
}

/*
const buildConfig = process.env.NODE_ENV === 'prd' ? require('./prd.config.js') : require('./dev.config.js')
// 빌드 모드에 따른 웹팩 설정

module.exports = merge(buildConfig, {
  publicPath: process.env.CONTEXT_PATH,
  outputDir: path.resolve(__dirname, "../backend/src/main/resources/static"),
  configureWebpack: {
    
    //output: { // 빌드시마다 js파일명 변경
    //  filename: 'js/[name].[hash].js',
    //  chunkFilename: 'js/[id].[hash].js' 
    //},
    
    resolve: {
      alias: {       
        '@': path.join(__dirname, 'src/')     
      }
    }
  }
})
*/