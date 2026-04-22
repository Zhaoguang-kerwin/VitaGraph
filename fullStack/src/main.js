import { createApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from './router'
import '../src/util/axios.config'
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
createApp(App)
    .use(pinia)
    .use(router)
    .use(ElementPlus)
    .mount('#app')
