<template>
    <div class="login-root" @keyup.escape="clearErrors">
        <aside class="login-story" aria-label="About Calypso">
            <div class="login-wordmark"><span class="login-monogram">C</span><div>calypso<small>BY CAVILL</small></div></div>
            <div class="story-content"><p class="story-eyebrow">CAMPUS INTELLIGENCE</p><h2>Better buildings.<br /><span>Brighter possibilities.</span></h2><p>One connected workspace for the resources, systems, and spaces that keep your campus moving.</p>
              <div class="story-features"><span><i class="fas fa-bolt" /> Energy</span><span><i class="fas fa-droplet" /> Water</span><span><i class="fas fa-leaf" /> Sustainability</span></div>
            </div>
            <img class="campus-art" src="/campus-illustration.svg" alt="" />
            <p class="story-footer">Thoughtfully connected. Sustainably managed.</p>
        </aside>
        <div class="login-panel">
        <!-- Decorative backdrop -->
        <div class="bg-gradient"></div>
        <div class="glow glow-a"></div>
        <div class="glow glow-b"></div>

        <!-- Card -->
        <section class="card" aria-labelledby="login-title" aria-describedby="login-subtitle">
            <header class="card-header">
                <div class="brand">
                    <div class="login-kicker">YOUR OPERATIONS WORKSPACE</div>
                    <div class="brand-text">
                        <h1 id="login-title" class="title">Welcome back</h1>
                        <p id="login-subtitle" class="subtitle">Sign in to your Calypso workspace.</p>
                    </div>
                </div>
            </header>

            <form class="form" @submit.prevent="onSubmit" novalidate>
                <!-- Error banner -->
                <div v-if="errorMsg" class="alert" role="alert">
                    {{ errorMsg }}
                </div>

                <!-- Username -->
                <label class="label" for="login-username">Username</label>
                <div class="input-wrap">
                    <input id="login-username" class="input" v-model.trim="username" type="text" autocomplete="username"
                        placeholder="Enter your username" :aria-invalid="!!fieldError.username"
                        :aria-describedby="fieldError.username ? 'err-user' : undefined" />
                    <span v-if="fieldError.username" id="err-user" class="field-err">{{ fieldError.username }}</span>
                </div>

                <!-- Password -->
                <label class="label" for="login-password">Password</label>
                <div class="input-wrap has-action">
                    <input id="login-password" class="input" :type="showPassword ? 'text' : 'password'"
                        v-model.trim="password" autocomplete="current-password" placeholder="••••••••"
                        :aria-invalid="!!fieldError.password"
                        :aria-describedby="fieldError.password ? 'err-pass' : undefined" />
                    <button type="button" class="input-action" :aria-pressed="showPassword ? 'true' : 'false'"
                        @click="showPassword = !showPassword" :title="showPassword ? 'Hide password' : 'Show password'">
                        {{ showPassword ? 'Hide' : 'Show' }}
                    </button>
                </div>
                <span v-if="fieldError.password" id="err-pass" class="field-err">{{ fieldError.password }}</span>

                <!-- Options row -->
                <div class="row">
                    <label class="check">
                        <input type="checkbox" v-model="remember" />
                        <span>Remember me</span>
                    </label>
                    <button class="link" type="button" @click="onForgot">Forgot password?</button>
                </div>

                <!-- Submit -->
                <button class="btn" type="submit" :disabled="disabled || loading">
                    <span v-if="!loading">Sign In</span>
                    <span v-else class="loading-label"><span class="loader" aria-hidden="true"></span> Signing in…</span>
                </button>
            </form>
            <p class="login-help"><i class="fas fa-shield-halved" aria-hidden="true" /> Your campus. One connected view.</p>
        </section>
        <p class="login-panel-footer">Calypso · Campus Operations</p>
        </div>
    </div>
</template>

<script setup>
import { getPageData } from "../../calypso-project-data.js"

import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// simple in-memory accounts
const accounts = getPageData("src/views/Login.vue", "accounts")

// form state
const username = ref(getPageData("src/views/Login.vue", "username"))
const password = ref(getPageData("src/views/Login.vue", "password"))
const remember = ref(getPageData("src/views/Login.vue", "remember"))
const showPassword = ref(getPageData("src/views/Login.vue", "showPassword"))
const loading = ref(getPageData("src/views/Login.vue", "loading"))
const errorMsg = ref(getPageData("src/views/Login.vue", "errorMsg"))
const fieldError = ref(getPageData("src/views/Login.vue", "fieldError"))

const disabled = computed(() => !username.value || !password.value)

function validate() {
    fieldError.value = { username: '', password: '' }
    errorMsg.value = ''
    let ok = true
    if (!username.value) {
        fieldError.value.username = 'Please enter your username.'
        ok = false
    }
    if (!password.value) {
        fieldError.value.password = 'Please enter your password.'
        ok = false
    }
    return ok
}

function clearErrors() {
    errorMsg.value = ''
    fieldError.value = { username: '', password: '' }
}

async function onSubmit() {
    if (!validate()) return
    loading.value = true
    errorMsg.value = ''

    try {
        // Simulate auth request
        await new Promise(res => setTimeout(res, 650))

        const key = username.value.trim().toLowerCase()
        const acct = accounts[key]
        if (!acct || acct.password !== password.value) {
            throw new Error('Invalid credentials.')
        }

        // Clear any stale auth keys first (avoids "stuck as admin")
        const AUTH_KEYS = ['auth_token', 'auth_role', 'role', 'username', 'remember_me']
        AUTH_KEYS.forEach(k => localStorage.removeItem(k))

        const token = 'dummy_token_' + Math.random().toString(36).slice(2)

        // Write fresh auth state
        localStorage.setItem('auth_token', token)
        localStorage.setItem('remember_me', remember.value ? '1' : '0')
        localStorage.setItem('auth_role', acct.role) // source of truth
        localStorage.setItem('role', acct.role)      // legacy (if anything still reads 'role')
        localStorage.setItem('username', key)

        // Notify other tabs/components
        window.dispatchEvent(new Event('auth-changed'))

        const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') && !route.query.redirect.startsWith('//') && !route.query.redirect.startsWith('/login') ? route.query.redirect : '/'
        router.replace(redirect)
    } catch (e) {
        errorMsg.value = e?.message || 'Unable to sign in. Please try again.'
    } finally {
        loading.value = false
    }
}

function onForgot() {
    errorMsg.value = 'Please contact an administrator to reset your password.'
}
</script>

<style scoped>
.login-root {
  width: 100%;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: 1.08fr 1fr;
  background: #0e1929;
  color: #e8f0fa;
  overflow: auto;
  font-family: var(--font-ui);
}
.login-story {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: 48px clamp(32px,5vw,80px);
  overflow: hidden;
  background: radial-gradient(ellipse at 20% 80%,#164b4844,transparent 60%),#0b1725;
  border-right: 1px solid #263b4b;
}
.login-wordmark {
  display: flex;
  align-items: center;
  gap: 13px;
  font-size: 29px;
  font-weight: 600;
  letter-spacing: -1.3px;
  z-index: 1;
}
.login-monogram {
  width: 42px;
  height: 44px;
  border: 1px solid #32665d;
  border-radius: 13px;
  color: #73e5cb;
  background: #193c35;
  display: grid;
  place-items: center;
  font-size: 29px;
}
.login-wordmark small {
  display: block;
  font-size: 9px;
  letter-spacing: 3px;
  color: #a4b9c9;
  margin-top: 1px;
}
.story-content {
  position: relative;
  z-index: 1;
  margin-top: clamp(64px,12vh,140px);
}
.story-eyebrow {
  font-size: 10px;
  color: #6ce0c5;
  letter-spacing: 2.2px;
  font-weight: 600;
  margin-bottom: 22px;
}
.story-content h2 {
  font-size: var(--text-metric);
  font-weight: 500;
  letter-spacing: -.025em;
  line-height: 1.16;
  margin: 0 0 22px;
  color: #edf5fa;
}
.story-content h2 span {
  color: #72d9c4;
}
.story-content>p:last-of-type {
  max-width: 350px;
  font-size: 15px;
  line-height: 1.8;
  color: #9fb2c6;
}
.story-features {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin: 28px 0 0;
}
.story-features span {
  display: flex;
  gap: 7px;
  align-items: center;
  border: 1px solid #2d4353;
  border-radius: 6px;
  padding: 7px 10px;
  font-size: 11px;
  color: #b2c8d8;
  background: #0f233055;
}
.story-features i {
  color: #6bc6b3;
}
.campus-art {
  width: 100%;
  max-width: 640px;
  margin: 30px auto 0;
  opacity: .8;
}
.story-footer {
  font-size: 11px;
  letter-spacing: .25px;
  color: #829bad;
  margin-top: auto;
  padding-top: 24px;
  z-index: 1;
}
.login-panel {
  position: relative;
  display: grid;
  place-content: center;
  padding: 64px 32px;
  min-height: 100dvh;
  background: radial-gradient(ellipse at 80% 0,#1d35412b,transparent 65%),#0e1929;
}
.bg-gradient,.glow {
  display: none;
}
.card {
  width: min(100%,380px);
  padding: 0;
  background: none;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  color: #e8f0fa;
  display: block;
  justify-self: center;
}
.card-header {
  margin-bottom: 34px;
}
.brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}
.login-kicker {
  font-size: 10px;
  letter-spacing: 1.5px;
  color: #85a1b6;
}
.title {
  margin: 0;
  font-weight: 550;
  font-size: var(--text-title);
  letter-spacing: -.025em;
  line-height: 1.3;
  color: #edf5fa;
}
.subtitle {
  font-size: 14px;
  line-height: 1.7;
  color: #9fb2c6;
  margin-top: 9px;
}
.form {
  display: grid;
  gap: 10px;
}
.label {
  font-size: 13px;
  color: #c2d1df;
  font-weight: 500;
  margin-top: 10px;
}
.input-wrap {
  position: relative;
  display: grid;
  gap: 6px;
  min-width: 0;
}
.input {
  width: 100%;
  height: 46px;
  background: #152638;
  border: 1px solid #2b4053;
  border-radius: 8px;
  color: #edf5fa;
  padding: 11px 13px;
  font-size: 14px;
  outline: none;
  transition: border-color .2s,box-shadow .2s;
}
.input::placeholder {
  color: #7f98ac;
}
.input:focus {
  border-color: #5bbfa9;
  box-shadow: 0 0 0 3px #4ad0ad1a;
}
.input[aria-invalid=true] {
  border-color: #e88f98;
}
.has-action {
  grid-template-columns: 1fr auto;
  gap: 8px;
}
.input-action {
  height: 46px;
  padding: 0 13px;
  border: 1px solid #2b4053;
  background: #192d3e;
  color: #bed1df;
  border-radius: 8px;
  font-size: 12px;
}
.input-action:hover {
  background: #233d50;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 14px 0 18px;
}
.check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #adc1d2;
}
.check input {
  accent-color: #58ccb2;
  width: 14px;
  height: 14px;
}
.link {
  border: 0;
  background: none;
  color: #72d9c4;
  font-size: 12px;
  padding: 4px 0;
}
.link:hover {
  text-decoration: underline;
}
.btn {
  height: 46px;
  background: #6addc0;
  color: #0b2a24;
  border: 1px solid #81e5cc;
  font-weight: 650;
  font-size: 14px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  width: 100%;
  box-shadow: 0 4px 16px #36b99412;
}
.btn:hover {
  background: #8be8d0;
}
.btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}
.loading-label {
  display: flex;
  align-items: center;
  gap: 9px;
}
.loader {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #0c3c3544;
  border-top-color: #0c3c35;
  border-radius: 50%;
  animation: spin .7s linear infinite;
}
.alert {
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.6;
  border: 1px solid #d37a8544;
  border-radius: 8px;
  background: #942d391a;
  color: #f5b9c1;
}
.field-err {
  font-size: 12px;
  color: #f5b9c1;
}
.login-help {
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px solid #26384b;
  text-align: center;
  font-size: 11px;
  color: #7f9aaf;
}
.login-help i {
  margin-right: 6px;
  color: #69bba8;
}
.login-panel-footer {
  position: absolute;
  bottom: 30px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 10px;
  letter-spacing: .4px;
  color: #6e899d;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media(max-width:900px) {
  .login-root {
    grid-template-columns: .9fr 1fr;
  }
  .login-story {
    padding: 36px 28px;
  }
  .story-content h2 {
    font-size: var(--text-metric);
  }
  .story-content {
    margin-top: 85px;
  }
  .story-features {
    gap: 8px;
  }
  .story-features span {
    font-size: 10px;
  }
  .campus-art {
    margin-top: 50px;
  }
  .login-panel {
    padding: 60px 28px;
  }
}
@media(max-width:680px) {
  .login-root {
    grid-template-columns: 1fr;
  }
  .login-story {
    min-height: auto;
    padding: 24px;
    border-right: 0;
    border-bottom: 1px solid #26384b;
  }
  .login-wordmark {
    font-size: 24px;
  }
  .story-content {
    margin-top: 32px;
  }
  .story-eyebrow {
    margin-bottom: 12px;
  }
  .story-content h2 {
    font-size: var(--text-metric);
    letter-spacing: -.025em;
    margin-bottom: 12px;
  }
  .story-content>p:last-of-type {
    font-size: 13px;
    max-width: 38ch;
  }
  .story-features,.campus-art,.story-footer {
    display: none;
  }
  .login-panel {
    min-height: auto;
    padding: 36px 24px 80px;
    place-content: initial;
  }
  .card {
    width: min(100%,400px);
  }
  .card-header {
    margin-bottom: 20px;
  }
  .title {
    font-size: var(--text-title);
  }
  .login-kicker {
    display: none;
  }
  .login-panel-footer {
    bottom: 22px;
  }
}
@media(prefers-reduced-motion:reduce) {
  .loader {
    animation: none;
  }
}
</style>
