<template>
    <div>
        <PageHead title="知识库">
            <template #buttons>
                <el-button type="primary">新增</el-button>
            </template>
        </PageHead>
        <TableSearch :formItem="formItem" @search="handleSearch" />
    </div>
</template>

<script setup>
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'

const formItem = [{
    label: '文章标题',
    prop: 'title',
    comp: 'input',
    placeholder: '请输入文章标题'
},
{
    label: '分类',
    prop: 'category',
    comp: 'select',
    options: [
        {
            label: '心理健康基础',
            value: '1'
        },
        {
            label: '情绪管理',
            value: '2'
        }
    ],
    placeholder: '请选择分类'
},
{
    label: '状态',
    prop: 'status',
    comp: 'select',
    options: [
        {
            label: '已发布',
            value: 'published'
        },
        {
            label: '草稿',
            value: 'draft'
        },
        {
            label: '已下架',
            value: 'offline'
        }
    ],
    placeholder: '请选择状态'
},
]

const handleSearch = (searchText) => {
    console.log(searchText)
}
</script>
