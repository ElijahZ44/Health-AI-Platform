<template>
    <div class="page-head">
        <p class="page-title">{{ props.title }}</p>
        <div class="action-btn">
            <slot name="buttons"></slot>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    title: {
        type: String,
        default: '页面标题'
    }
})
</script>



<style lang="scss" scoped>
.page-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    background-color: #fff;
}

.page-title {
    font-size: 18px;
    font-weight: 600;
    color: #304156;
}
</style>
