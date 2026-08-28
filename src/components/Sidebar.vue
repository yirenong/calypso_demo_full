<template>
  <aside :class="['app-sidebar', { collapsed }]">
    <button class="close-btn" aria-label="Close menu" @click="$emit('toggle-sidebar')">&times;</button>

    <div class="brand">
      <img src="../assets/cavill_logo2.png" alt="Cavill">
    </div>

    <nav>
      <section>
        <span class="menu-title">MENU</span>
        <router-link to="/" class="menu-link"><i class="fas fa-home" /><span>Dashboard</span></router-link>
      </section>

      <section>
        <span class="menu-title">MANAGEMENT</span>
        <router-link to="/building-management" class="menu-link"><i class="fas fa-building" /><span>Real-Time Metrics</span></router-link>
        <router-link to="/energy-management" class="menu-link"><i class="fas fa-bolt" /><span>Energy Management</span></router-link>
        <router-link to="/water-management" class="menu-link"><i class="fas fa-droplet" /><span>Water Management</span></router-link>
        <router-link to="/waste-management" class="menu-link"><i class="fas fa-recycle" /><span>Waste Management</span></router-link>
        <router-link to="/tenant-management" class="menu-link"><i class="fas fa-person" /><span>Tenant Management</span></router-link>
        <router-link to="/landscape-management" class="menu-link"><i class="fas fa-leaf" /><span>Landscape Management</span></router-link>
      </section>
    </nav>

    <div class="bottom-logo">
      <img src="../assets/cavill_logo.png" alt="Cavill Logo">
    </div>
  </aside>
</template>

<script setup>
defineProps({ collapsed: Boolean })
defineEmits(['toggle-sidebar'])
</script>

<style scoped>
.app-sidebar{position:fixed;inset:0 auto 0 0;z-index:1000;width:240px;overflow:hidden;background:#1d293d;color:#d4d9e2;border-top:1px solid #8d96a5;box-shadow:3px 0 12px rgba(0,0,0,.22);transition:width .3s,transform .3s}.brand{height:126px;padding-top:16px;display:flex;flex-direction:column;align-items:center;gap:31px}.brand img{width:190px;height:94px;object-fit:contain}.brand strong{align-self:flex-start;white-space:nowrap;font-size:12px;font-weight:700}nav{padding-top:0}nav section{margin-bottom:26px}.menu-title{display:block;margin-bottom:8px;font-size:12px;color:#cbd2dd}.menu-link{height:39px;padding:0 9px 0 3px;display:flex;align-items:center;gap:10px;color:#d4d9e2;text-decoration:none;font-size:12px;font-weight:700;white-space:nowrap;border-radius:0 3px 3px 0}.menu-link i{width:12px;text-align:center;font-size:12px}.menu-link:hover{background:#293750}.menu-link.router-link-exact-active,.menu-link.router-link-active{background:#33425f;color:#fff}.close-btn{display:none}.app-sidebar.collapsed{width:76px}.app-sidebar.collapsed .brand strong,.app-sidebar.collapsed .menu-title,.app-sidebar.collapsed .menu-link span{display:none}.app-sidebar.collapsed .brand{height:98px;gap:0}.app-sidebar.collapsed .brand img{width:100px;height:78px}.app-sidebar.collapsed .menu-link{justify-content:center;padding:0}.app-sidebar.collapsed .menu-link i{font-size:16px;width:auto}
@media(max-width:900px){.app-sidebar{width:0;transform:translateX(-100%)}.app-sidebar.collapsed{width:min(82vw,320px);transform:translateX(0)}.app-sidebar.collapsed .brand{height:126px;gap:31px}.app-sidebar.collapsed .brand img{width:190px;height:94px}.app-sidebar.collapsed .brand strong,.app-sidebar.collapsed .menu-title,.app-sidebar.collapsed .menu-link span{display:block}.app-sidebar.collapsed .menu-link{justify-content:flex-start;padding:0 12px}.app-sidebar.collapsed .menu-link i{width:16px;font-size:13px}.close-btn{display:block;position:absolute;right:12px;top:8px;border:0;background:transparent;color:#fff;font-size:25px}}
.brand{height:126px;padding-top:16px;gap:0;justify-content:flex-start}
.app-sidebar.collapsed .brand{height:98px}
@media(max-width:900px){.app-sidebar.collapsed .brand{height:126px}}
.bottom-logo{position:absolute;bottom:16px;left:0;width:100%;display:flex;justify-content:center;align-items:center}.bottom-logo img{width:auto;height:38px;object-fit:contain;transition:height .3s,max-width .3s}.app-sidebar.collapsed .bottom-logo img{max-width:55px;height:38px}
@media(max-width:900px){.app-sidebar.collapsed .bottom-logo img{max-width:none;height:38px}}
</style>
