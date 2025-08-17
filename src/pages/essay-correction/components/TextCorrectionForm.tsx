import React, { useState } from 'react';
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
  CardContent
} from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';
// import { useRequest } from 'alova/client';
import { essayCorrectionApi } from '../../../api/methods/essay-correction.methods';

interface TextCorrectionFormProps {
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

export const TextCorrectionForm: React.FC<TextCorrectionFormProps> = ({ 
  onTaskCreated,
  onMessage 
}) => {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('default');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    
    // 表单验证
    const newErrors: string[] = [];
    if (!text.trim()) {
      newErrors.push('请输入要批改的文本内容');
    }
    if (text.length > 5000) {
      newErrors.push('文本内容不能超过5000字符');
    }
    
    if (newErrors.length > 0) {
      console.error('表单验证失败:', newErrors);
      setErrors(newErrors);
      return;
    }

    try {
      setSubmitting(true);
      setErrors([]);
      
      const response = await essayCorrectionApi.submitTextCorrection({
        content: text.trim(),
        title: title.trim() || undefined,
        grade: grade
      });
      
      onTaskCreated(response.taskId);
      onMessage('作文提交成功，正在批改中...', 'success');
      
      // 清空表单
      setText('');
      setTitle('');
      setGrade('default');
      
    } catch (error: any) {
      console.error('提交文本批改失败:', error);
      
      const errorMessage = error.message || '提交失败，请重试';
      setErrors([errorMessage]);
      onMessage(errorMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          文本作文批改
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

          <TextField
            fullWidth
            multiline
            rows={12}
            variant="outlined"
            label="请输入要批改的英语作文"
            placeholder="请在此输入您的英语作文内容..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={submitting}
            helperText={`已输入 ${text.length}/5000 字符`}
            inputProps={{
              maxLength: 5000
            }}
          />

          {submitting && (
            <Box>
              <LinearProgress />
              <Typography variant="body2" className="text-center mt-2">
                正在提交作文，请稍候...
              </Typography>
            </Box>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting || !text.trim()}
            startIcon={<SendIcon />}
            fullWidth
            sx={{ mt: 2 }}
          >
            {submitting ? '提交中...' : '提交批改'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};