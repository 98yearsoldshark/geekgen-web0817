import React, { useState } from 'react';
import { 
  Container, 
  Paper, 
  Typography, 
  Box, 
  Tab, 
  Tabs,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material';
import { TextCorrectionForm } from './components/TextCorrectionForm';
import { ImageCorrectionForm } from './components/ImageCorrectionForm';
import { CorrectionHistory } from './components/CorrectionHistory';
import { CorrectionResult } from './components/CorrectionResult';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`essay-correction-tabpanel-${index}`}
      aria-labelledby={`essay-correction-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export const EssayCorrectionPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [currentTaskId, setCurrentTaskId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info'
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    console.log('📑 [EssayCorrectionPage] 切换标签页:', {
      from: activeTab,
      to: newValue,
      tabNames: ['文本批改', '图片批改', '批改历史']
    });
    setActiveTab(newValue);
  };

  const handleTaskCreated = (taskId: number) => {
    console.log('🎯 [EssayCorrectionPage] 任务创建成功:', {
      taskId: taskId,
      previousTaskId: currentTaskId
    });
    setCurrentTaskId(taskId);
    setSnackbar({
      open: true,
      message: '作文已提交，正在批改中...',
      severity: 'success'
    });
  };

  const handleSnackbarClose = () => {
    console.log('🔕 [EssayCorrectionPage] 关闭消息提示');
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const showMessage = (message: string, severity: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    console.log('💬 [EssayCorrectionPage] 显示消息:', {
      message: message,
      severity: severity
    });
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  return (
    <Container maxWidth="lg" className="py-6">
      <Paper elevation={2} className="p-6">
        <Typography variant="h4" className="mb-6 text-center" color="primary">
          智能作文批改系统
        </Typography>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange}
            aria-label="essay correction tabs"
            centered
          >
            <Tab label="文本批改" id="essay-correction-tab-0" />
            <Tab label="图片批改" id="essay-correction-tab-1" />
            <Tab label="批改历史" id="essay-correction-tab-2" />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <TextCorrectionForm 
            onTaskCreated={handleTaskCreated}
            onMessage={showMessage}
          />
        </TabPanel>
        
        <TabPanel value={activeTab} index={1}>
          <ImageCorrectionForm 
            onTaskCreated={handleTaskCreated}
            onMessage={showMessage}
          />
        </TabPanel>
        
        <TabPanel value={activeTab} index={2}>
          <CorrectionHistory onMessage={showMessage} />
        </TabPanel>

        {currentTaskId && (
          <Box className="mt-6">
            <CorrectionResult 
              taskId={currentTaskId} 
              onMessage={showMessage}
              onClose={() => setCurrentTaskId(null)}
            />
          </Box>
        )}
      </Paper>

      {/* 消息提示 */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};