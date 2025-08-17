import React, { useState, useRef } from 'react';
import {
  TextField,
  Button,
  Box,
  Alert,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Card,
  CardContent,
  Paper
} from '@mui/material';
import { 
  CloudUpload as CloudUploadIcon,
  Send as SendIcon,
  Image as ImageIcon 
} from '@mui/icons-material';
// import { useRequest } from 'alova/client';
import { essayCorrectionApi } from '../../../api/methods/essay-correction.methods';

interface ImageCorrectionFormProps {
  onTaskCreated: (taskId: number) => void;
  onMessage: (message: string, severity?: 'success' | 'error' | 'warning' | 'info') => void;
}

const gradeOptions = [
  { value: 'elementary', label: '小学' },
  { value: 'junior', label: '初中' },
  { value: 'high', label: '高中' },
  { value: 'cet4', label: '大学四级' },
  { value: 'cet6', label: '大学六级' },
  { value: 'default', label: '默认级别' },
];

export const ImageCorrectionForm: React.FC<ImageCorrectionFormProps> = ({ 
  onTaskCreated,
  onMessage 
}) => {
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('default');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🖼️ [ImageCorrection] 文件选择事件触发');
    const file = event.target.files?.[0];
    if (!file) {
      console.log('⚠️ [ImageCorrection] 没有选择文件');
      return;
    }

    console.log('📁 [ImageCorrection] 选择的文件信息:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    });

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp'];
    if (!allowedTypes.includes(file.type)) {
      console.error('❌ [ImageCorrection] 文件类型不支持:', file.type);
      setErrors(['只支持 JPG、PNG、BMP 格式的图片！']);
      return;
    }

    // 验证文件大小（10MB限制）
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      console.error('❌ [ImageCorrection] 文件大小超过限制:', `${file.size} bytes > ${maxSize} bytes`);
      setErrors(['图片大小不能超过10MB！']);
      return;
    }

    console.log('✅ [ImageCorrection] 文件验证通过');
    setSelectedFile(file);
    setErrors([]);

    // 创建预览
    console.log('🔄 [ImageCorrection] 开始创建图片预览');
    const reader = new FileReader();
    reader.onload = (e) => {
      console.log('✅ [ImageCorrection] 图片预览创建成功');
      setPreviewUrl(e.target?.result as string);
    };
    reader.onerror = (e) => {
      console.error('❌ [ImageCorrection] 图片预览创建失败:', e);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    console.log('🎯 [ImageCorrection] 拖拽文件到上传区域');
    event.preventDefault();
    const files = event.dataTransfer.files;
    console.log('📂 [ImageCorrection] 拖拽文件数量:', files.length);
    
    if (files.length > 0) {
      const file = files[0];
      console.log('📁 [ImageCorrection] 拖拽的第一个文件:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      // 模拟input change事件
      const input = fileInputRef.current;
      if (input) {
        console.log('🔄 [ImageCorrection] 模拟input change事件');
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        handleFileChange({ target: input } as any);
      } else {
        console.error('❌ [ImageCorrection] 文件输入引用不存在');
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    // 避免频繁打印拖拽悬停事件
  };

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('🚀 [ImageCorrection] 提交图片批改表单');
    e.preventDefault();
    
    console.log('📝 [ImageCorrection] 表单数据:', {
      title: title,
      grade: grade,
      hasFile: !!selectedFile,
      fileName: selectedFile?.name,
      fileSize: selectedFile?.size,
      fileType: selectedFile?.type
    });
    
    // 表单验证
    const newErrors: string[] = [];
    if (!selectedFile) {
      console.error('❌ [ImageCorrection] 验证失败: 未选择文件');
      newErrors.push('请选择要上传的图片文件');
    }
    
    if (newErrors.length > 0) {
      console.error('❌ [ImageCorrection] 表单验证失败:', newErrors);
      setErrors(newErrors);
      return;
    }

    try {
      console.log('🔄 [ImageCorrection] 开始提交请求');
      setSubmitting(true);
      setErrors([]);
      
      // 将图片转换为Base64
      console.log('🔄 [ImageCorrection] 开始转换图片为Base64');
      const base64Data = await fileToBase64(selectedFile!);
      console.log('✅ [ImageCorrection] Base64转换完成，数据长度:', base64Data.length);
      
      const requestData = {
        content: base64Data,
        title: title.trim() || undefined,
        type: 'IMAGE' as const
      };
      console.log('📤 [ImageCorrection] 准备发送API请求:', {
        hasContent: !!requestData.content,
        contentLength: requestData.content.length,
        title: requestData.title,
        type: requestData.type
      });
      
      const response = await essayCorrectionApi.submitImageCorrection(requestData);
      console.log('✅ [ImageCorrection] API请求成功，响应:', response);
      
      onTaskCreated(response.taskId);
      onMessage('图片上传成功，正在批改中...', 'success');
      console.log('🎉 [ImageCorrection] 任务创建成功，任务ID:', response.taskId);
      
      // 清空表单
      console.log('🧹 [ImageCorrection] 清空表单数据');
      setTitle('');
      setGrade('default');
      setSelectedFile(null);
      setPreviewUrl('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('❌ [ImageCorrection] API请求失败:', error);
      console.error('📋 [ImageCorrection] 错误详情:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        response: error.response
      });
      
      const errorMessage = error.message || '上传失败，请重试';
      setErrors([errorMessage]);
      onMessage(errorMessage, 'error');
    } finally {
      setSubmitting(false);
      console.log('🏁 [ImageCorrection] 提交请求完成');
    }
  };

  // 将文件转换为Base64
  const fileToBase64 = (file: File): Promise<string> => {
    console.log('🔄 [ImageCorrection] 开始Base64转换，文件信息:', {
      name: file.name,
      size: file.size,
      type: file.type
    });
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const result = reader.result as string;
          console.log('📋 [ImageCorrection] FileReader读取完成，结果长度:', result.length);
          
          // 移除Data URL前缀，只保留Base64数据
          const base64Data = result.split(',')[1];
          console.log('✅ [ImageCorrection] Base64数据提取完成:', {
            originalLength: result.length,
            base64Length: base64Data.length,
            prefix: result.substring(0, 30) + '...'
          });
          
          resolve(base64Data);
        } catch (error) {
          console.error('❌ [ImageCorrection] Base64转换处理失败:', error);
          reject(new Error('Base64转换处理失败'));
        }
      };
      reader.onerror = (error) => {
        console.error('❌ [ImageCorrection] FileReader读取失败:', error);
        reject(new Error('文件读取失败'));
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          图片作文批改
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit} className="space-y-4">
          {errors.length > 0 && (
            <Alert severity="error">
              {errors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="作文标题"
                placeholder="请输入作文标题（可选）"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={submitting}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>作文级别</InputLabel>
                <Select
                  value={grade}
                  label="作文级别"
                  onChange={(e) => setGrade(e.target.value)}
                  disabled={submitting}
                >
                  {gradeOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* 文件上传区域 */}
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              textAlign: 'center',
              border: '2px dashed',
              borderColor: selectedFile ? 'success.main' : 'grey.300',
              bgcolor: selectedFile ? 'success.light' : 'grey.50',
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'primary.light'
              }
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/bmp"
              style={{ display: 'none' }}
              onChange={handleFileChange}
              disabled={submitting}
            />
            
            {previewUrl ? (
              <Box>
                <img
                  src={previewUrl}
                  alt="预览"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '200px',
                    objectFit: 'contain',
                    marginBottom: '16px'
                  }}
                />
                <Typography variant="body1" color="success.main">
                  ✓ {selectedFile?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  点击重新选择图片
                </Typography>
              </Box>
            ) : (
              <Box>
                <ImageIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  点击或拖拽图片到此区域上传
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  支持 JPG、PNG、BMP 格式，文件大小不超过 10MB
                </Typography>
              </Box>
            )}
          </Paper>

          {submitting && (
            <Box>
              <LinearProgress />
              <Typography variant="body2" className="text-center mt-2">
                正在上传图片，请稍候...
              </Typography>
            </Box>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting || !selectedFile}
            startIcon={submitting ? <CloudUploadIcon /> : <SendIcon />}
            fullWidth
            sx={{ mt: 2 }}
          >
            {submitting ? '上传中...' : '提交批改'}
          </Button>
        </Box>

        {/* 使用说明 */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            📝 使用说明：
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • 请确保图片清晰，字迹工整，光线充足<br/>
            • 建议图片分辨率不低于600x400像素<br/>
            • 支持手写和打印的英语作文<br/>
            • 系统会自动识别文字内容并进行智能批改
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};