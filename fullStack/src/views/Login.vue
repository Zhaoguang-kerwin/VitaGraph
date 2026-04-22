<template>
    <div>
        <div class="container">
            <div class="left">
                <!-- 这是动画人部分先用颜色代替 -->
                <!-- 占比是4 -->
                <div class="Pcontainer">
                    <div class="person1">
                        <div class="eyes">
                            <div class="Weye">
                                <div class="eye"></div>
                            </div>
                            <div class="Weye">
                                <div class="eye"></div>
                            </div>
                        </div>
                    </div>
                    <div class="person2">
                        <div class="eyes">
                            <div class="Weye">
                                <div class="Beye"></div>
                            </div>
                            <div class="Weye">
                                <div class="Beye"></div>
                            </div>
                        </div>
                    </div>
                    <div class="person3">
                        <div class="eyes">
                            <div class="Weye">
                                <div class="Beye"></div>
                            </div>
                            <div class="Weye">
                                <div class="Beye"></div>
                            </div>
                        </div>
                    </div>
                    <div class="person4">
                        <div class="eyes">
                            <div class="Weye">
                                <div class="eye"></div>
                            </div>
                            <div class="Weye">
                                <div class="eye"></div>
                            </div>
                        </div>
                        <div class="mouse-container">
                            <div class="mouse"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="right">
                <!-- 这是表单校验的地方 -->
                <!-- 占比是6 -->
                <div class="content">
                    <div class="header">
                        <h2 class="title">
                            VitaGraph 营养视界后台系统
                        </h2>
                        <p class="tip">Plase Enter Your Infomation</p>
                    </div>
                    <div class="form">
                        <form>
                            <div class="inputTxt">
                                <label for="input">用户名</label>
                                <div>
                                    <input type="input" name="input" id="input" class="input"
                                        v-model="loginForm.username" @blur="validate()" />
                                    <div class="error">{{ errors.username }}</div>
                                </div>
                            </div>
                            <div class="inputPassword">
                                <label for="password">密码</label>
                                <div>
                                    <input type="password" name="password" id="password" class="password"
                                        v-model="loginForm.password" @blur="validate()" />
                                    <div class="error">{{ errors.password }}</div>
                                </div>
                            </div>
                        </form>
                    </div>
                    <button class="login" @click="handleLogin()">Login</button>
                </div>
            </div>
            <div class="bottom">
                专注于打造更好的营养管理平台
            </div>
        </div>
    </div>
</template>
<script setup>
import { onMounted, onUnmounted, reactive } from 'vue'
import axios from '../util/request'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import userStore from '../store/userStore'
const store = userStore()
const router = useRouter()
// ================= DOM =================
let person1, person2, person3, person4
let inputText, inputPas

// ================= 鼠标 =================
const mouse = { x: 0, y: 0 }
const handleMouseMove = (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
}

// ================= 眨眼 =================
function blinkPair(eyes, time) {
    if (!eyes.length) return

    let originalHeight =
        parseFloat(window.getComputedStyle(eyes[0]).height) || 19

    function animate() {
        let height = originalHeight
        let direction = -1

        function frame() {
            height += direction * 1.5

            if (height <= 0) {
                height = 0
                direction = 1
            }
            if (height >= originalHeight) {
                eyes.forEach(el => el.style.height = originalHeight + 'px')
                return
            }

            eyes.forEach(el => {
                el.style.height = height + 'px'
            })

            requestAnimationFrame(frame)
        }

        requestAnimationFrame(frame)
    }

    return setInterval(animate, time)
}

// ================= 眼睛 =================
function eyeFollow(container) {
    if (!container) return

    let pupils = container.querySelectorAll('.Beye, .eye, .mouse')
    if (!pupils.length) return

    let states = Array.from(pupils).map(() => ({ x: 0, y: 0 }))

    function animate() {
        pupils.forEach((pupil, i) => {
            let rect = pupil.parentElement.getBoundingClientRect()
            let cx = rect.left + rect.width / 2
            let cy = rect.top + rect.height / 2

            let dx = mouse.x - cx
            let dy = mouse.y - cy

            let angle = Math.atan2(dy, dx)

            let tx = Math.cos(angle) * 3
            let ty = Math.sin(angle) * 3

            states[i].x += (tx - states[i].x) * 0.1
            states[i].y += (ty - states[i].y) * 0.1

            pupil.style.transform =
                `translate(${states[i].x}px, ${states[i].y}px)`
        })

        requestAnimationFrame(animate)
    }

    animate()
}

// ================= 🧍 倾斜（⭐无延迟版） =================
function tiltFollow(container) {
    if (!container) return

    container.style.transformOrigin = "center bottom"

    function animate() {
        let rect = container.getBoundingClientRect()
        let centerX = rect.left + rect.width / 2

        let percent = (mouse.x - centerX) / rect.width
        percent = Math.max(-1, Math.min(1, percent))

        if (Math.abs(percent) < 0.05) percent = 0

        let targetTilt = -percent * 4

        // ⭐ 关键：直接同步（无延迟）
        container._tilt = targetTilt

        applyTransform(container)

        requestAnimationFrame(animate)
    }

    animate()
}

// ================= 样式工具 =================
function applyStyle(el, styles) {
    Object.keys(styles).forEach(key => {
        if (key !== 'transform') {
            el.style[key] = styles[key]
        }
    })
}

// ================= transform 合成（终极版） =================
function applyTransform(el) {
    let base = el.dataset.baseTransform || ''
    let match = base.match(/skewX\((-?\d+)deg\)/)
    let baseDeg = match ? parseFloat(match[1]) : 0

    let tilt = el._tilt || 0
    let anim = el._animDeg || 0

    let final = baseDeg + tilt + anim

    el.style.transform = `skewX(${final}deg)`
}

// ================= transform 动画（不阻塞鼠标） =================
function animateTransform(el, targetTransform, duration = 400) {
    let matchTarget = targetTransform.match(/skewX\((-?\d+)deg\)/)
    let targetDeg = matchTarget ? parseFloat(matchTarget[1]) : 0

    let start = el._animDeg || 0
    let startTime = performance.now()

    function frame(now) {
        let progress = (now - startTime) / duration
        if (progress > 1) progress = 1

        let ease = 1 - Math.pow(1 - progress, 3)
        let value = start + (targetDeg - start) * ease

        el._animDeg = value

        applyTransform(el)

        if (progress < 1) {
            requestAnimationFrame(frame)
        } else {
            el._animDeg = targetDeg
        }
    }

    requestAnimationFrame(frame)
}

// ================= 输入联动 =================
function bindInput(input, el, focusStyle, blurStyle) {
    if (!input || !el) return

    input.addEventListener('focus', () => {
        applyStyle(el, focusStyle)
        animateTransform(el, focusStyle.transform || 'skewX(0deg)')
    })

    input.addEventListener('blur', () => {
        applyStyle(el, blurStyle)
        animateTransform(el, blurStyle.transform || 'skewX(0deg)')
    })
}

// ================= 生命周期 =================
let timers = []

onMounted(() => {
    person1 = document.querySelector('.person1')
    person2 = document.querySelector('.person2')
    person3 = document.querySelector('.person3')
    person4 = document.querySelector('.person4')

    inputText = document.querySelector('.input')
    inputPas = document.querySelector('.password')

        ;[person1, person2, person3, person4].forEach(el => {
            if (el) el.dataset.baseTransform = ''
        })

    document.addEventListener('mousemove', handleMouseMove)

        ;[person1, person2, person3, person4].forEach(p => {
            eyeFollow(p)
            tiltFollow(p)
        })

    timers.push(blinkPair(person1.querySelectorAll('.Weye'), 3000))
    timers.push(blinkPair(person2.querySelectorAll('.Weye'), 4000))
    timers.push(blinkPair(person3.querySelectorAll('.Weye'), 5000))
    timers.push(blinkPair(person4.querySelectorAll('.Weye'), 6000))

    bindInput(inputText, person1,
        { transform: 'skewX(-6deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputPas, person1,
        { transform: 'skewX(-5deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputText, person2,
        { height: '440px', transform: 'skewX(-18deg)', transition: 'all 0.6s' },
        { height: '400px', transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputPas, person2,
        { transform: 'skewX(-5deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputText, person3,
        { transform: 'skewX(-12deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputPas, person3,
        { transform: 'skewX(-7deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputText, person4,
        { transform: 'skewX(-5deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )

    bindInput(inputPas, person4,
        { transform: 'skewX(-3deg)', transition: 'all 0.6s' },
        { transform: 'skewX(0deg)', transition: 'all 0.6s' }
    )
})

onUnmounted(() => {
    document.removeEventListener('mousemove', handleMouseMove)
    timers.forEach(t => clearInterval(t))
})
const loginForm = reactive({
    username: '',
    password: ''
})
const errors = reactive({
    username: '',
    password: ''
})
//密码校验
const validate = () => {
    // 用户名校验
    let valid = true
    if (!loginForm.username) {
        errors.username = '请输入用户名'
        valid = false
    } else {
        errors.username = ''
    }
    // 密码校验
    if (!loginForm.password) {
        errors.password = '请输入密码'
        valid = false
    } else if (loginForm.password.length < 6) {
        errors.password = '密码至少6位'
        valid = false
    } else {
        errors.password = ''
    }

    return valid
}
const handleLogin = () => {
    if (!validate()) return

    console.log('通过校验，发请求')
    axios.post('/adminapi/user/login', loginForm).then(res => {
        console.log(res.data);
        if (res.data.ActionType === 'OK') {
            store.changeUserInfo(res.data.data)
            router.push('/home')
        } else {
            ElMessage.error('用户名和密码不匹配!')
        }
    })
}
</script>
<style lang="scss" scoped>
* {
    margin: 0;
    padding: 0;
}

body {
    display: flex;
    width: 100vw;
    height: 100vh;
}

.container {
    width: 1200px;
    height: 880px;
    box-shadow: 1px 1px 5px rgb(126, 125, 125);
    margin: auto;
    display: flex;
    position: relative;
}

.left {
    width: 600px;
    background-color: #232323;
    display: flex;
}

.left .Pcontainer {
    width: 500px;
    height: 500px;
    margin: auto;
    position: relative;
}

.left .Pcontainer .person1 {
    width: 260px;
    height: 200px;
    background-color: #FF9B6B;
    position: absolute;
    bottom: 0;
    border-radius: 50% 50% 0 0;
    z-index: 100;
    transform-origin: center bottom;
}

.left .Pcontainer .person1 .eyes {
    width: 58px;
    height: 12px;
    display: flex;
    justify-content: space-between;
    position: absolute;
    left: 97px;
    top: 81.9871px;
}

/* 统一样式 */
.left .Pcontainer .person1 .eyes .Weye,
.left .Pcontainer .person4 .eyes .Weye {
    width: 19px;
    height: 19px;
    background-color: white;
    border-radius: 50%;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
}

.left .Pcontainer .person1 .eyes .eye,
.left .Pcontainer .person4 .eyes .eye {
    width: 7px;
    height: 7px;
    background-color: black;
    border-radius: 50%;
    position: absolute;
}

.left .Pcontainer .person2 {
    width: 180px;
    height: 400px;
    position: absolute;
    left: 70px;
    bottom: 0;
    background-color: rgb(108, 63, 245);
    border-radius: 10px 10px 0px 0px;
    z-index: 1;
    transform-origin: center bottom;
}

.left .Pcontainer .person2 .eyes {
    width: 70px;
    height: 19px;
    display: flex;
    justify-content: space-between;
    position: absolute;
    left: 60px;
    top: 41.9982px;
}

.left .Pcontainer .person2 .eyes .Weye {
    width: 19px;
    height: 19px;
    background-color: white;
    border-radius: 50%;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
}

.left .Pcontainer .person2 .eyes .Beye {
    width: 7px;
    height: 7px;
    background-color: black;
    border-radius: 50%;
    position: absolute;

}

.left .Pcontainer .person3 {
    position: absolute;
    left: 240px;
    width: 120px;
    height: 310px;
    bottom: 0;
    background-color: rgb(45, 45, 45);
    border-radius: 8px 8px 0px 0px;
    z-index: 101;
}

.left .Pcontainer .person3 .eyes {
    width: 70px;
    height: 19px;
    display: flex;
    justify-content: space-between;
    position: absolute;
    left: 28px;
    top: 30.6648px;
}

.left .Pcontainer .person3 .eyes .Weye {
    width: 19px;
    height: 19px;
    background-color: white;
    border-radius: 50%;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
}

.left .Pcontainer .person3 .eyes .Beye {
    width: 7px;
    height: 7px;
    background-color: black;
    border-radius: 50%;
    position: absolute;
}

.left .Pcontainer .person4 {
    left: 310px;
    position: absolute;
    bottom: 0;
    width: 140px;
    height: 230px;
    background-color: rgb(232, 215, 84);
    border-radius: 70px 70px 0px 0px;
    z-index: 103;
}

.left .Pcontainer .person4 .eyes {
    width: 58px;
    height: 12px;
    display: flex;
    justify-content: space-between;
    position: absolute;
    left: 43px;
    top: 35.2537px;
}

.left .Pcontainer .person4 .mouse-container {
    width: 80px;
    height: 12px;
    position: absolute;
    left: 34px;
    top: 82.7204px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.left .Pcontainer .person4 .mouse {
    width: 60px;
    height: 4px;
    background-color: black;
    border-radius: 2px;
    position: absolute;
}

.right {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
}

.right .content {
    width: 420px;
    height: 400px;
}

.right .content .header {
    text-align: center;
}

.right .content .header .tip {
    font-size: 12px;
    color: rgb(185, 181, 181);
    margin-top: 5px;
}

.right .content .form {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
}

label {
    font-size: 12px;
}

.right .content .form .inputPassword {
    margin-top: 15px;
}

.right .content .form input {
    width: 396px;
    height: 28px;
    padding: 5px 10px;
    border-radius: 5px;
    border: 1px solid rgb(185, 180, 180);
    outline: none;
    margin-top: 2px;
}

.right .content .form input:focus {
    outline-style: double;
    outline-width: 1px;
    outline-offset: 1px;
    outline-color: rgb(71, 69, 69);
}

.right .content .buttonGroup {
    margin-top: 15px;
    display: flex;
    justify-content: space-between;
}

.right .content .buttonGroup {
    display: flex;
    align-items: center;
}

.container .right .content .buttonGroup .checkboxGroup {
    display: flex;
    align-items: center;
}

.container .right .content .buttonGroup .checkboxGroup .checkbox {
    margin-right: 5px;
}

a {
    text-decoration: none;
    color: black;
    font-size: 12px;
}

a:hover {
    text-decoration: underline;
}

.container .right .login {
    width: 420px;
    padding: 0px 20px;
    height: 40px;
    margin-top: 20px;
    background-color: #171717;
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
}

.container .right .login:hover {
    opacity: 0.9;
}

.container .right .otherWay {
    margin-top: 20px;
    width: 380px;
    padding: 0px 20px;
    height: 40px;
    border: 1px solid black;
    text-align: center;
    line-height: 40px;
    border-radius: 10px;
    font-size: 14px;
}

.container .right .otherWay:hover {
    background-color: rgba(250, 248, 248, 0.8)
}

.container .right .signUp {
    text-align: center;
    margin-top: 20px;
    font-size: 12px;
}

.container .right .signUp span {
    margin-right: 5px;
    color: rgb(185, 181, 181);
}

.bottom {
    position: absolute;
    bottom: 30%;
    right: 15%;
    font-weight: 700;
    font-size: 18px;
    color: gray;
    text-align: center;
    font-family: 'Times New Roman', Times, serif;
}

.error {
    color: red;
    font-size: 12px;
    margin-top: 4px;
}
</style>