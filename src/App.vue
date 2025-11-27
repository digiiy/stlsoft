<template>
    <router-view :key="$route.path" />
</template>

<script>

export default {
    name: 'App',
    data() {
        return {
            
        }
    },
    components: {
        
    },
    beforeMount() {
        console.log("App.js beforemount");
    },
    mounted() {
        console.log("App.js mounted");
    },
    computed : {
    },
    watch: {
    },
    methods : {
        
    }
}
</script>

<style lang="scss">
    @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap");
    @import "./assets/common.scss";
</style>
