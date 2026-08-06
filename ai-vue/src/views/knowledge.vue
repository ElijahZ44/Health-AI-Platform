<template>
    <div>
        <PageHead title="知识库">
            <template #buttons>
                <el-button type="primary" @click="handleAdd">
                    <el-icon><Plus /></el-icon>新增文章
                </el-button>
            </template>
        </PageHead>
        
        <div class="knowledge-container">
            <TableSearch :formItem="formItem" @search="handleSearch" />
            
            <el-table 
                v-loading="loading" 
                :data="tableData" 
                style="width: 100%"
                stripe
                class="article-table"
            >
                <el-table-column type="index" label="序号" width="60" align="center" />
                <el-table-column label="封面" width="120" align="center">
                    <template #default="{ row }">
                        <el-image
                            :src="row.cover"
                            :preview-src-list="[row.cover]"
                            fit="cover"
                            class="cover-thumb"
                        >
                            <template #error>
                                <div class="cover-placeholder">
                                    <el-icon :size="24"><Picture /></el-icon>
                                </div>
                            </template>
                        </el-image>
                    </template>
                </el-table-column>
                <el-table-column prop="title" label="文章标题" min-width="200">
                    <template #default="{ row }">
                        <span class="title-link" @click="handleView(row)">{{ row.title }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="categoryName" label="分类" width="140" align="center">
                    <template #default="{ row }">
                        <el-tag :type="getCategoryTagType(row.categoryId)" effect="plain">
                            {{ row.categoryName }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="statusName" label="状态" width="100" align="center">
                    <template #default="{ row }">
                        <el-tag :type="getStatusTagType(row.status)" effect="dark">
                            {{ row.statusName }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="author" label="作者" width="120" align="center" />
                <el-table-column prop="viewCount" label="浏览量" width="100" align="center" />
                <el-table-column prop="createTime" label="创建时间" width="170" align="center" />
                <el-table-column label="操作" width="220" align="center" fixed="right">
                    <template #default="{ row }">
                        <el-button type="primary" link @click="handleEdit(row)">
                            <el-icon><Edit /></el-icon>编辑
                        </el-button>
                        <el-button 
                            :type="row.status === 'published' ? 'warning' : 'success'" 
                            link 
                            @click="handleToggleStatus(row)"
                        >
                            <el-icon><component :is="row.status === 'published' ? 'Close' : 'Check'" /></el-icon>
                            {{ row.status === 'published' ? '下架' : '发布' }}
                        </el-button>
                        <el-button type="danger" link @click="handleDelete(row)">
                            <el-icon><Delete /></el-icon>删除
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
            
            <div class="pagination-container">
                <el-pagination
                    v-model:current-page="pagination.page"
                    v-model:page-size="pagination.pageSize"
                    :page-sizes="[10, 20, 50, 100]"
                    :total="pagination.total"
                    background
                    layout="total, sizes, prev, pager, next, jumper"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                />
            </div>
        </div>
        
        <!-- 文章编辑弹窗 -->
        <el-dialog 
            v-model="dialogVisible" 
            :title="dialogTitle" 
            width="800px"
            @closed="handleDialogClosed"
        >
            <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
                <el-form-item label="封面" prop="cover">
                    <el-upload
                        class="cover-uploader"
                        :auto-upload="false"
                        :show-file-list="false"
                        :on-change="handleCoverChange"
                        :before-upload="beforeUpload"
                        accept="image/*"
                    >
                        <img v-if="formData.cover" :src="formData.cover" class="cover-preview" />
                        <div v-else class="cover-uploader-placeholder">
                            <el-icon :size="28"><Plus /></el-icon>
                            <div class="el-upload__text">点击上传封面</div>
                            <div class="el-upload__tip">支持 jpg/png 格式，大小不超过 2MB</div>
                        </div>
                    </el-upload>
                </el-form-item>
                <el-form-item label="文章标题" prop="title">
                    <el-input v-model="formData.title" placeholder="请输入文章标题" />
                </el-form-item>
                <el-form-item label="分类" prop="categoryId">
                    <el-select v-model="formData.categoryId" placeholder="请选择分类" style="width: 100%">
                        <el-option 
                            v-for="cat in categoryList" 
                            :key="cat.id" 
                            :label="cat.name" 
                            :value="cat.id"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="状态" prop="status">
                    <el-radio-group v-model="formData.status">
                        <el-radio value="published">已发布</el-radio>
                        <el-radio value="draft">草稿</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="内容摘要" prop="summary">
                    <el-input 
                        v-model="formData.summary" 
                        type="textarea" 
                        :rows="3" 
                        placeholder="请输入文章摘要"
                    />
                </el-form-item>
                <el-form-item label="文章内容" prop="content">
                    <div style="border: 1px solid #dcdfe6; border-radius: 4px; width: 100%;">
                        <Toolbar
                            :editor="editorRef"
                            :default-config="toolbarConfig"
                            mode="default"
                        />
                        <Editor
                            v-model="formData.content"
                            :default-config="editorConfig"
                            mode="default"
                            style="height: 300px; overflow-y: auto;"
                            @on-created="handleEditorCreated"
                        />
                    </div>
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, shallowRef, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Picture } from '@element-plus/icons-vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'
import { getArticleList, addArticle, updateArticle, deleteArticle, getCategoryList, uploadCover } from '@/api/article'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'

const loading = ref(false)
const tableData = ref([])
const categoryList = ref([])
const dialogVisible = ref(false)
const formRef = ref(null)
const isEdit = ref(false)
const editId = ref(null)
const coverUploading = ref(false)

// 富文本编辑器相关
const editorRef = shallowRef()
const toolbarConfig = {}
const editorConfig = { placeholder: '请输入文章内容...' }

const handleEditorCreated = (editor) => {
    editorRef.value = editor
}

onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor == null) return
    editor.destroy()
})

const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
})

const formItem = [
    { label: '文章标题', prop: 'title', comp: 'input', placeholder: '请输入文章标题' },
    { 
        label: '分类', 
        prop: 'categoryId', 
        comp: 'select', 
        options: [
            { label: '心理健康基础', value: 1 },
            { label: '情绪管理', value: 2 },
            { label: '人际关系', value: 3 },
            { label: '压力缓解', value: 4 }
        ],
        placeholder: '请选择分类'
    },
    { 
        label: '状态', 
        prop: 'status', 
        comp: 'select', 
        options: [
            { label: '已发布', value: 'published' },
            { label: '草稿', value: 'draft' },
            { label: '已下架', value: 'offline' }
        ],
        placeholder: '请选择状态'
    }
]

const searchParams = reactive({
    title: '',
    categoryId: '',
    status: ''
})

const formData = reactive({
    title: '',
    categoryId: 1,
    status: 'draft',
    summary: '',
    cover: '',
    content: ''
})

const formRules = {
    title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
    categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }],
    content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }]
}

const dialogTitle = ref('新增文章')

const fetchList = async () => {
    loading.value = true
    try {
        const { data } = await getArticleList({
            page: pagination.page,
            pageSize: pagination.pageSize,
            ...searchParams
        })
        tableData.value = data?.data?.list || []
        pagination.total = data?.data?.total || 0
    } catch (error) {
        console.error('获取文章列表失败', error)
        tableData.value = []
        pagination.total = 0
    } finally {
        loading.value = false
    }
}

const fetchCategories = async () => {
    try {
        const { data } = await getCategoryList()
        categoryList.value = data?.data || []
    } catch (error) {
        console.error('获取分类列表失败', error)
        categoryList.value = []
    }
}

const handleSearch = (params) => {
    Object.assign(searchParams, params)
    pagination.page = 1
    fetchList()
}

const handleAdd = () => {
    isEdit.value = false
    editId.value = null
    dialogTitle.value = '新增文章'
    Object.assign(formData, { title: '', categoryId: 1, status: 'draft', summary: '', cover: '', content: '' })
    dialogVisible.value = true
}

const handleEdit = (row) => {
    isEdit.value = true
    editId.value = row.id
    dialogTitle.value = '编辑文章'
    Object.assign(formData, {
        title: row.title,
        categoryId: row.categoryId,
        status: row.status,
        summary: row.summary || '',
        cover: row.cover || '',
        content: row.content || ''
    })
    dialogVisible.value = true
}

const handleView = (row) => {
    ElMessageBox.alert(
        `<div style="max-height: 300px; overflow-y: auto;"><p><strong>标题：</strong>${row.title}</p><p><strong>分类：</strong>${row.categoryName}</p><p><strong>作者：</strong>${row.author}</p><p><strong>浏览量：</strong>${row.viewCount}</p><p><strong>创建时间：</strong>${row.createTime}</p></div>`,
        '文章详情',
        { dangerouslyUseHTMLString: true }
    )
}

const handleToggleStatus = async (row) => {
    const newStatus = row.status === 'published' ? 'offline' : 'published'
    const actionText = newStatus === 'published' ? '发布' : '下架'
    try {
        await ElMessageBox.confirm(`确定要${actionText}这篇文章吗？`, '提示', {
            type: 'warning'
        })
        await updateArticle(row.id, { status: newStatus })
        ElMessage.success(`${actionText}成功`)
        fetchList()
    } catch {}
}

const handleDelete = async (row) => {
    try {
        await ElMessageBox.confirm(`确定要删除文章「${row.title}」吗？`, '提示', {
            type: 'warning'
        })
        await deleteArticle(row.id)
        ElMessage.success('删除成功')
        fetchList()
    } catch {}
}

const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/')
    const isLt2M = file.size / 1024 / 1024 < 2
    
    if (!isImage) {
        ElMessage.error('只能上传图片文件!')
        return false
    }
    if (!isLt2M) {
        ElMessage.error('图片大小不能超过 2MB!')
        return false
    }
    return true
}

const handleCoverChange = async (uploadFile) => {
    const raw = uploadFile.raw
    if (!beforeUpload(raw)) return
    
    coverUploading.value = true
    try {
        const { data } = await uploadCover(raw)
        formData.cover = data.url
        ElMessage.success('封面上传成功')
    } catch (error) {
        console.error('封面上传失败', error)
        ElMessage.error('封面上传失败')
    } finally {
        coverUploading.value = false
    }
}

const handleSubmit = async () => {
    try {
        await formRef.value.validate()
        if (isEdit.value) {
            await updateArticle(editId.value, formData)
            ElMessage.success('更新成功')
        } else {
            await addArticle(formData)
            ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        fetchList()
    } catch {}
}

const handleSizeChange = (val) => {
    pagination.pageSize = val
    pagination.page = 1
    fetchList()
}

const handleCurrentChange = (val) => {
    pagination.page = val
    fetchList()
}

const handleDialogClosed = () => {
    formRef.value?.resetFields()
}

const getCategoryTagType = (categoryId) => {
    const types = { 1: '', 2: 'success', 3: 'warning', 4: 'danger' }
    return types[categoryId] || ''
}

const getStatusTagType = (status) => {
    const types = { published: 'success', draft: 'warning', offline: 'info' }
    return types[status] || 'info'
}

onMounted(() => {
    fetchList()
    fetchCategories()
})
</script>

<style scoped>
.knowledge-container {
    padding: 20px;
}

.article-table {
    margin-top: 20px;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.cover-thumb {
    width: 80px;
    height: 50px;
    border-radius: 4px;
    border: 1px solid #ebeef5;
}

.cover-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 50px;
    background: #f5f7fa;
    color: #c0c4cc;
    border-radius: 4px;
}

.title-link {
    color: #409eff;
    cursor: pointer;
    text-decoration: none;
    
    &:hover {
        text-decoration: underline;
    }
}

.pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
}

.cover-uploader :deep(.el-upload) {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    width: 160px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: border-color 0.3s;
    
    &:hover {
        border-color: #409eff;
    }
}

.cover-uploader :deep(.el-upload-tip) {
    display: none;
}

.cover-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.cover-uploader-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8c939d;
    
    .el-upload__text {
        font-size: 12px;
        margin-top: 6px;
    }
    
    .el-upload__tip {
        font-size: 11px;
        margin-top: 4px;
        color: #c0c4cc;
    }
}
</style>