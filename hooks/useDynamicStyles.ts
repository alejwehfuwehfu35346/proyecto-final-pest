import { useTheme } from '@/context/ThemeContext';

export function useDynamicStyles() {
  const { colors, isDark } = useTheme();

  const getContainerStyle = () => ({
    flex: 1,
    backgroundColor: isDark ? colors.background : '#FFFFFF',
  });

  const getCardStyle = () => ({
    backgroundColor: isDark ? colors.card : 'white',
  });

  const getTextStyle = () => ({
    color: isDark ? colors.text : '#1F2937',
  });

  const getSecondaryTextStyle = () => ({
    color: isDark ? colors.text : '#6B7280',
  });

  const getBorderStyle = () => ({
    borderColor: isDark ? colors.border : '#F3F4F6',
  });

  return {
    getContainerStyle,
    getCardStyle, 
    getTextStyle,
    getSecondaryTextStyle,
    getBorderStyle,
    isDark,
    colors
  };
}