module.exports = function(api) {
    api.cache(true);
    return {
        presets: [
            '@vue/cli-plugin-babel/preset'
        ],
        env: {
            //production mode에서 console 제거
            production: {
                plugins: ['transform-remove-console']
            }
        }
    }
}