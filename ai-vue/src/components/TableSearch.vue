<template>
    <el-form :model="searchText" :inline="true" class="demo-form-inline">
        <template v-for="item in formItem" :key="item.prop">
            <el-form-item :label="item.label" :prop="item.prop">
                <el-select 
                    v-if="item.comp === 'select'" 
                    v-model="searchText[item.prop]" 
                    :placeholder="item.placeholder" 
                    clearable
                    class="search-select"
                >
                    <el-option v-if="item.options" label="全部" value=""/>
                    <el-option 
                        v-for="option in item.options"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                </el-select>
                <el-input 
                    v-else 
                    v-model="searchText[item.prop]" 
                    :placeholder="item.placeholder" 
                    clearable
                />
            </el-form-item>
        </template>
        <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
    </el-form>
</template>

<script setup>
    import { ref } from 'vue'
    import { Search, Refresh } from '@element-plus/icons-vue'

    const searchText = ref({})

    const props = defineProps({
        formItem: {
            type: Array,
            default: () => []
        }
    })

    const emit = defineEmits(['search'])

    // 查询按钮
    const handleSearch = () => {
        emit('search', { ...searchText.value })
    }

    // 重置按钮
    const handleReset = () => {
        searchText.value = {}
        emit('search', {})
    }
</script>

<style scoped>
    .search-select {
        width: 200px;
    }
</style>