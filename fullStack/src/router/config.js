import Center from '../views/center/Center.vue'
import Home from '../views/home/Home.vue'
import UserAdd from '../views/user-manage/UserAdd.vue'
import UserList from '../views/user-manage/UserList.vue'
import NotFound from '../views/notfound/NotFound.vue'
import FoodAdd from '../views/food-manage/FoodAdd.vue'
import FoodList from '../views/food-manage/FoodList.vue'
import ElementAdd from '../views/element-manage/ElementAdd.vue'
import ElementList from '../views/element-manage/ElementList.vue'
import TopicsAdd from '../views/topics-manage/TopicsAdd.vue'
import TopicsList from '../views/topics-manage/TopicsList.vue'
import EditTopic from '../views/topics-manage/EditTopic.vue'
const routes = [
    {
        path: '/center',
        name: 'center',
        component: Center
    },
    {
        path: '/home',
        name: 'home',
        component: Home
    },
    {
        path: '/food-manage/addfood',
        name: 'addfood',
        component: FoodAdd
    },
    {
        path: '/food-manage/foodlist',
        name: 'foodlist',
        component: FoodList
    },
    {
        path: '/user-manage/adduser',
        name: 'adduser',
        component: UserAdd,
        requireAdmin: true
    },
    {
        path: '/element-manage/addelement',
        name: 'addelement',
        component: ElementAdd
    },
    {
        path: '/element-manage/elementlist',
        name: 'elementlist',
        component: ElementList
    },
    {
        path: '/user-manage/userlist',
        name: 'userlist',
        component: UserList,
        requireAdmin: true
    },
    {
        path: '/topics-manage/topicsadd',
        name: 'topicsAdd',
        component: TopicsAdd,
    },
    {
        path: '/topics-manage/topicslist',
        name: 'topicsList',
        component: TopicsList,
    },
    {
        path: '/topics-manage/edittopic/:id',
        name: 'edittopic',
        component: EditTopic,
    },
    {
        path: '/user-manage/userlist',
        name: 'userlist',
        component: UserList,
        requireAdmin: true
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: NotFound
    },
    {
        path: '/',
        redirect: '/home'
    }
]
export default routes