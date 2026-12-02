<template>
  <aside id="workspace-navigation" :class="['app-sidebar', { collapsed }]" aria-label="Primary navigation" @keydown.esc="$emit('toggle-sidebar')">
    <div class="sidebar-brand">
      <router-link to="/" class="brand-link" aria-label="Calypso home"><span class="calypso-mark">C</span><span class="brand-copy"><strong>calypso<sup>&reg;</sup></strong><small>BY CAVILL</small></span></router-link>
      <button class="close-btn" aria-label="Close menu" @click="$emit('toggle-sidebar')"><i class="fas fa-xmark" /></button>
    </div>
    <div class="workspace-label"><i class="fas fa-building-columns" /><span>Campus operations<small>Management workspace</small></span></div>
    <nav aria-label="Modules">
      <section v-for="group in navigation" :key="group.label">
        <span class="menu-title">{{ group.label }}</span>
        <router-link v-for="item in group.items.filter(item => !item.admin || isAdmin)" :key="item.path" :to="item.path" class="menu-link" :title="item.label" :aria-label="item.label" :aria-current="route.path === item.path ? 'page' : undefined">
          <i :class="['fas', item.icon]" aria-hidden="true" /><span>{{ item.label }}</span>
        </router-link>
      </section>
    </nav>
    <div class="sidebar-footer-logo">
      <img src="../assets/cavill_logo.png" alt="Cavill" />
    </div>
    <div class="sidebar-bottom"><span class="sidebar-bottom-icon"><i class="fas fa-leaf" /></span><div><strong>Smarter spaces.</strong><small>A more sustainable campus.</small></div></div>
  </aside>
</template>
<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
defineProps({ collapsed: Boolean })
defineEmits(['toggle-sidebar'])
const route = useRoute()
const isAdmin = computed(() => { route.path; return localStorage.getItem('auth_role') === 'admin' })
const navigation = [
  { label: 'WORKSPACE', items: [{ path: '/', label: 'Overview', icon: 'fa-table-cells-large' }] },
  { label: 'RESOURCE MANAGEMENT', items: [
    { path: '/energy-management', label: 'Energy', icon: 'fa-bolt' },
    { path: '/water-management', label: 'Water', icon: 'fa-droplet' },
    { path: '/waste-management', label: 'Waste & recycling', icon: 'fa-recycle' },
    { path: '/tenant-management', label: 'Tenants', icon: 'fa-users' },
    { path: '/landscape-management', label: 'Landscape', icon: 'fa-seedling' }
  ] },
  { label: 'BUILDING SYSTEMS', items: [
    { path: '/building-management', label: 'Real-time metrics', icon: 'fa-wave-square', admin: true },
    { path: '/air-management', label: 'Air management', icon: 'fa-wind' }
  ] }
]
</script>
<style scoped>
.app-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 1000;
  width: 240px;
  display: flex;
  flex-direction: column;
  background: #0c1726;
  color: #9eafc5;
  border-right: 1px solid #223044;
  transition: width .25s,transform .25s;
  overflow: hidden;
}
.sidebar-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26px 22px 22px;
}
.brand-link {
  display: flex;
  gap: 11px;
  align-items: center;
  text-decoration: none;
  color: #f1f6fc;
}
.calypso-mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 38px;
  border: 1px solid #2c665f;
  border-radius: 12px;
  background: #14332f;
  color: #69e5cc;
  font-size: 25px;
  font-weight: 700;
  flex-shrink: 0;
}
.brand-copy strong {
  font-size: 25px;
  letter-spacing: -1px;
  font-weight: 650;
}
.brand-copy sup {
  font-size: 10px;
  vertical-align: top;
  margin-left: 3px;
}
.brand-copy small {
  display: block;
  font-size: 10px;
  letter-spacing: 2.5px;
  color: #8297ad;
  margin-top: 4px;
}
.workspace-label {
  margin: 0 16px 24px;
  padding: 12px 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #263348;
  border-radius: 10px;
  background: #111e2f;
  font-size: 13px;
  color: #dce6f1;
}
.workspace-label>i {
  color: #64cdb8;
}
.workspace-label small {
  display: block;
  color: #8294ac;
  font-size: 11px;
  margin-top: 4px;
}
nav {
  overflow-y: auto;
  flex: 1;
  padding: 0 12px 12px;
}
nav section {
  margin-bottom: 24px;
}
.menu-title {
  display: block;
  color: #8294ad;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  padding: 0 12px;
  margin-bottom: 10px;
}
.menu-link {
  position: relative;
  min-height: 43px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: #a4b5ca;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  margin: 3px 0;
  white-space: nowrap;
  transition: background .2s,color .2s;
}
.menu-link i {
  width: 18px;
  text-align: center;
  font-size: 15px;
}
.menu-link:hover {
  background: #17263a;
  color: #eef5fc;
}
.menu-link.router-link-active {
  color: #69e5cc;
  background: #16342f;
  border-color: #285148;
}
.menu-link.router-link-active:before {
  content: '';
  position: absolute;
  left: -13px;
  width: 3px;
  height: 20px;
  background: #61dac1;
  border-radius: 3px;
}
.sidebar-bottom {
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid #223044;
  margin: 0 18px;
  padding: 20px 0;
}
.sidebar-bottom-icon {
  display: grid;
  place-items: center;
  color: #70c5b3;
  width: 30px;
  height: 34px;
  background: #18332f;
  border-radius: 8px;
}
.sidebar-bottom strong {
  font-size: 12px;
  color: #d4e0ed;
  font-weight: 500;
}
.sidebar-bottom small {
  display: block;
  font-size: 10px;
  margin-top: 4px;
  color: #7f93ac;
}
.close-btn {
  display: none;
}
.sidebar-footer-logo {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  padding: 12px 16px 14px;
}
.sidebar-footer-logo img {
  display: block;
  width: auto;
  height: 42px;
  max-width: 120px;
  object-fit: contain;
}
.collapsed .sidebar-footer-logo img {
  height: 30px;
  max-width: 36px;
}
.collapsed {
  width: 76px;
}
.collapsed .sidebar-brand {
  padding: 26px 20px;
}
.collapsed .brand-copy,.collapsed .workspace-label,.collapsed .menu-title,.collapsed .menu-link span,.collapsed .sidebar-bottom div {
  display: none;
}
.collapsed nav {
  padding: 12px;
}
.collapsed .menu-link {
  justify-content: center;
  padding: 12px 0;
}
.collapsed .sidebar-bottom {
  margin: 0 20px;
}
.collapsed .sidebar-bottom-icon {
  flex-shrink: 0;
}
@media(max-width:900px) {
  .app-sidebar {
    width: 260px;
    transform: translateX(-100%);
    visibility: hidden;
  }
  .app-sidebar.collapsed {
    width: 260px;
    transform: translateX(0);
    visibility: visible;
  }
  .collapsed .sidebar-brand {
    padding: 26px 22px 22px;
  }
  .collapsed .brand-copy,.collapsed .menu-title,.collapsed .menu-link span,.collapsed .sidebar-bottom div {
    display: block;
  }
  .collapsed .workspace-label {
    display: flex;
  }
  .collapsed nav {
    padding: 0 12px 12px;
  }
  .collapsed .menu-link {
    justify-content: flex-start;
    padding: 10px 12px;
  }
  .close-btn {
    display: block;
    background: none;
    border: 0;
    color: #a4b5ca;
    padding: 10px;
  }
  .collapsed .sidebar-bottom {
    margin: 0 18px;
  }
  .collapsed .sidebar-footer-logo img {
    height: 42px;
    max-width: 120px;
  }
}
</style>
