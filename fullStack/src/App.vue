<template>
  <router-view />
</template>
<style lang="scss">
* {
  margin: 0;
  padding: 0;
}

::-webkit-scrollbar {
  width: 5px;
  height: 5px;
  position: absolute;
}

// 可以拖动的那一块
::-webkit-scrollbar-thumb {
  background: #1890ff;
}

// 轨道背景
::-webkit-scrollbar-track {
  background: #ddd;
}
</style>