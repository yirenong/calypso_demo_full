<template>
  <div id="app">
    <template v-if="!isLogin">
      <a class="skip-link" href="#main-content">Skip to content</a>
      <Sidebar :collapsed="isCollapsed" @toggle-sidebar="toggleSidebar" />
      <button v-if="isCollapsed" class="sidebar-backdrop" aria-label="Close navigation" @click="toggleSidebar" />
      <div class="main" :class="{ collapsed: isCollapsed }">
        <Navbar :collapsed="isCollapsed" @toggle-sidebar="toggleSidebar" />
        <main id="main-content" class="view-container" tabindex="-1">
          <section v-if="route.path === '/'" class="workspace-intro">
            <div><p class="eyebrow">YOUR CAMPUS, CONNECTED</p><h1>Campus overview</h1><p>A clear view of your resources, spaces, and building performance.</p></div>
            <span class="workspace-tag"><i class="fas fa-layer-group" aria-hidden="true" /> Operations workspace</span>
          </section>
          <router-view />
          <footer class="workspace-footer"><span>CALYPSO <span class="footer-divider">/</span> Campus intelligence</span><span>Powered by Cavill</span></footer>
        </main>
      </div>
    </template>
    <router-view v-else />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'


const isCollapsed = ref(false)
function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value
}

const route = useRoute()
const router = useRouter()

// Helper: read token safely
function hasToken() {
  return !!localStorage.getItem('auth_token')
}

// The login route renders once, outside the authenticated workspace.
const isLogin = computed(() => route.name === 'Login')

// Redirect rules:
// - If NO token and not already on Login -> go to Login (preserve intended path as ?redirect=...)
// The router handles authenticated redirects when entering /login.
function enforceAuth() {
  const authed = hasToken()
  if (!authed && route.name !== 'Login') {
    router.replace({ name: 'Login', query: { redirect: route.fullPath } })
  }
}

// Initial check
onMounted(() => {
  enforceAuth()
})

watch(() => route.path, () => {
  if (window.matchMedia('(max-width: 900px)').matches) isCollapsed.value = false
})

// Re-check on every navigation
watch(() => route.fullPath, () => {
  enforceAuth()
})

// Also react to login/logout happening in other tabs or programmatically:
// - Login code should set auth_token and (optionally) dispatch 'auth-changed'
// - Logout should remove it and dispatch too
function onAuthStorage(e) {
  if (e.key === 'auth_token' || e.key === null) enforceAuth()
}
window.addEventListener('storage', onAuthStorage)
window.addEventListener('auth-changed', enforceAuth)
onBeforeUnmount(() => {
  window.removeEventListener('storage', onAuthStorage)
  window.removeEventListener('auth-changed', enforceAuth)
})
</script>

<style scoped>
#app {
  display: flex;
  height: 100vh;
  width: 100%;
  min-width: 0;
  position: relative;
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin-left: 240px;
  transition: margin-left 0.3s;
}

.main.collapsed {
  margin-left: 76px;
}

.view-container {
  margin-top: 60px;
  flex: 1;
  overflow: auto;
  background: var(--main-bg-color);
  padding: clamp(12px, 2vw, 20px);
  min-width: 0;
}

/* Mobile responsive */
@media (max-width: 900px) {
  .main {
    margin-left: 0;
  }

  .main.collapsed {
    margin-left: 0;
  }

  .view-container {
    padding: 12px;
  }
}

</style>
