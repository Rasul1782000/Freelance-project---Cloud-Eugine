import React, { useMemo } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme, useSpacing, useRadii, useShadows, useColors } from '@theme';

type SpacingToken = keyof ReturnType<typeof useSpacing>;
type RadiusToken = keyof ReturnType<typeof useRadii>;
type ShadowToken = keyof ReturnType<typeof useShadows>;
type ColorToken = keyof ReturnType<typeof useColors>['bg'] | keyof ReturnType<typeof useColors>['text'] | keyof ReturnType<typeof useColors>['border'] | 'transparent';

interface BoxProps extends React.ComponentPropsWithoutRef<typeof View> {
  p?: SpacingToken;
  px?: SpacingToken;
  py?: SpacingToken;
  pt?: SpacingToken;
  pr?: SpacingToken;
  pb?: SpacingToken;
  pl?: SpacingToken;
  m?: SpacingToken;
  mx?: SpacingToken;
  my?: SpacingToken;
  mt?: SpacingToken;
  mr?: SpacingToken;
  mb?: SpacingToken;
  ml?: SpacingToken;

  display?: 'flex' | 'none';
  flex?: number;
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  gap?: SpacingToken;
  rowGap?: SpacingToken;
  columnGap?: SpacingToken;
  flexWrap?: 'wrap' | 'nowrap';
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: number | string;
  overflow?: 'visible' | 'hidden' | 'scroll';
  alignSelf?: 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';

  w?: number | string;
  h?: number | string;
  minW?: number | string;
  maxW?: number | string;
  minH?: number | string;
  maxH?: number | string;
  aspectRatio?: number;

  bg?: ColorToken;
  opacity?: number;

  borderRadius?: RadiusToken;
  borderTopLeftRadius?: RadiusToken;
  borderTopRightRadius?: RadiusToken;
  borderBottomLeftRadius?: RadiusToken;
  borderBottomRightRadius?: RadiusToken;
  borderWidth?: number;
  borderColor?: ColorToken;
  borderStyle?: 'solid' | 'dashed' | 'dotted';

  shadow?: ShadowToken;

  position?: 'relative' | 'absolute';
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;
  zIndex?: number;

  transform?: ViewStyle['transform'];
  style?: StyleProp<ViewStyle>;
}

function getSpacing(value: SpacingToken | undefined, spacing: ReturnType<typeof useSpacing>) {
  if (value === undefined) return undefined;
  return spacing[value];
}

function getRadius(value: RadiusToken | undefined, radii: ReturnType<typeof useRadii>) {
  if (value === undefined) return undefined;
  return radii[value];
}

function getShadow(value: ShadowToken | undefined, shadows: ReturnType<typeof useShadows>) {
  if (value === undefined) return undefined;
  return shadows[value];
}

function getColor(value: ColorToken | undefined, colors: ReturnType<typeof useColors>) {
  if (value === undefined) return undefined;
  if (value === 'transparent') return 'transparent';
  
  const bgColors = colors.bg as Record<string, string>;
  const textColors = colors.text as Record<string, string>;
  const borderColors = colors.border as Record<string, string>;
  const statusColors = colors.status as Record<string, { bg: string; text: string; border: string }>;
  const buttonColors = colors.button as Record<string, { fill: string; text: string; border?: string }>;
  const inputColors = colors.input as Record<string, string>;
  const cardColors = colors.card as Record<string, string>;

  if (value in bgColors) return bgColors[value];
  if (value in textColors) return textColors[value];
  if (value in borderColors) return borderColors[value];
  if (value in statusColors) return statusColors[value].bg;
  if (value in buttonColors) return buttonColors[value].fill;
  if (value in inputColors) return inputColors[value];
  if (value in cardColors) return cardColors[value];
  
  return value;
}

export const Box = React.forwardRef<React.ComponentPropsWithoutRef<typeof View>['ref'], BoxProps>(
  (
    {
      p, px, py, pt, pr, pb, pl,
      m, mx, my, mt, mr, mb, ml,
      display, flex, flexDirection, alignItems, justifyContent, gap, rowGap, columnGap, flexWrap,
      flexGrow, flexShrink, flexBasis, overflow, alignSelf,
      w, h, minW, maxW, minH, maxH, aspectRatio,
      bg, opacity,
      borderRadius, borderTopLeftRadius, borderTopRightRadius, borderBottomLeftRadius, borderBottomRightRadius,
      borderWidth, borderColor, borderStyle,
      shadow,
      position, top, right, bottom, left, zIndex,
      transform,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const spacing = useSpacing();
    const radii = useRadii();
    const shadows = useShadows();
    const colors = useColors();

    const computedStyle: ViewStyle = useMemo(() => {
      const s: ViewStyle = {};

      if (p !== undefined) s.padding = getSpacing(p, spacing);
      if (px !== undefined) { s.paddingHorizontal = getSpacing(px, spacing); }
      if (py !== undefined) { s.paddingVertical = getSpacing(py, spacing); }
      if (pt !== undefined) { s.paddingTop = getSpacing(pt, spacing); }
      if (pr !== undefined) { s.paddingRight = getSpacing(pr, spacing); }
      if (pb !== undefined) { s.paddingBottom = getSpacing(pb, spacing); }
      if (pl !== undefined) { s.paddingLeft = getSpacing(pl, spacing); }

      if (m !== undefined) s.margin = getSpacing(m, spacing);
      if (mx !== undefined) { s.marginHorizontal = getSpacing(mx, spacing); }
      if (my !== undefined) { s.marginVertical = getSpacing(my, spacing); }
      if (mt !== undefined) { s.marginTop = getSpacing(mt, spacing); }
      if (mr !== undefined) { s.marginRight = getSpacing(mr, spacing); }
      if (mb !== undefined) { s.marginBottom = getSpacing(mb, spacing); }
      if (ml !== undefined) { s.marginLeft = getSpacing(ml, spacing); }

      if (display) s.display = display;
      if (flex !== undefined) s.flex = flex;
      if (flexDirection) s.flexDirection = flexDirection;
      if (alignItems) s.alignItems = alignItems;
      if (justifyContent) s.justifyContent = justifyContent;
      if (gap !== undefined) s.gap = getSpacing(gap, spacing);
      if (rowGap !== undefined) s.rowGap = getSpacing(rowGap, spacing);
      if (columnGap !== undefined) s.columnGap = getSpacing(columnGap, spacing);
      if (flexWrap) s.flexWrap = flexWrap;
      if (flexGrow !== undefined) s.flexGrow = flexGrow;
      if (flexShrink !== undefined) s.flexShrink = flexShrink;
      if (flexBasis !== undefined) s.flexBasis = flexBasis;
      if (overflow) s.overflow = overflow;
      if (alignSelf) s.alignSelf = alignSelf;

      if (w !== undefined) s.width = w;
      if (h !== undefined) s.height = h;
      if (minW !== undefined) s.minWidth = minW;
      if (maxW !== undefined) s.maxWidth = maxW;
      if (minH !== undefined) s.minHeight = minH;
      if (maxH !== undefined) s.maxHeight = maxH;
      if (aspectRatio !== undefined) s.aspectRatio = aspectRatio;

      if (bg) s.backgroundColor = getColor(bg, colors);
      if (opacity !== undefined) s.opacity = opacity;

      if (borderRadius !== undefined) s.borderRadius = getRadius(borderRadius, radii);
      if (borderTopLeftRadius !== undefined) s.borderTopLeftRadius = getRadius(borderTopLeftRadius, radii);
      if (borderTopRightRadius !== undefined) s.borderTopRightRadius = getRadius(borderTopRightRadius, radii);
      if (borderBottomLeftRadius !== undefined) s.borderBottomLeftRadius = getRadius(borderBottomLeftRadius, radii);
      if (borderBottomRightRadius !== undefined) s.borderBottomRightRadius = getRadius(borderBottomRightRadius, radii);
      if (borderWidth !== undefined) s.borderWidth = borderWidth;
      if (borderColor) s.borderColor = getColor(borderColor, colors);
      if (borderStyle) s.borderStyle = borderStyle;

      if (shadow) {
        const shadowStyle = getShadow(shadow, shadows);
        Object.assign(s, shadowStyle);
      }

      if (position) s.position = position;
      if (top !== undefined) s.top = top;
      if (right !== undefined) s.right = right;
      if (bottom !== undefined) s.bottom = bottom;
      if (left !== undefined) s.left = left;
      if (zIndex !== undefined) s.zIndex = zIndex;

      if (transform) s.transform = transform;

      return s;
    }, [p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, display, flex, flexDirection, alignItems, justifyContent, gap, rowGap, columnGap, flexWrap, flexGrow, flexShrink, flexBasis, overflow, alignSelf, w, h, minW, maxW, minH, maxH, aspectRatio, bg, opacity, borderRadius, borderTopLeftRadius, borderTopRightRadius, borderBottomLeftRadius, borderBottomRightRadius, borderWidth, borderColor, borderStyle, shadow, position, top, right, bottom, left, zIndex, transform, spacing, radii, shadows, colors]);

    return (
      <View ref={ref} style={[computedStyle, style]} {...rest}>
        {children}
      </View>
    );
  }
);

Box.displayName = 'Box';

export const Flex = ({ children, direction = 'row', align = 'center', justify, gap = 3, wrap, style, ...props }: {
  children: React.ReactNode;
  direction?: 'row' | 'column';
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  gap?: SpacingToken;
  wrap?: 'wrap' | 'nowrap';
  style?: StyleProp<ViewStyle>;
} & Omit<BoxProps, 'flexDirection' | 'alignItems' | 'justifyContent' | 'gap' | 'flexWrap' | 'children'>) => (
  <Box flexDirection={direction} alignItems={align} justifyContent={justify} gap={gap} flexWrap={wrap} style={style} {...props}>
    {children}
  </Box>
);

export const Grid = ({ children, columns = 2, gap = 3, style, ...props }: {
  children: React.ReactNode;
  columns?: number;
  gap?: SpacingToken;
  style?: StyleProp<ViewStyle>;
} & Omit<BoxProps, 'flexDirection' | 'flexWrap' | 'gap' | 'children'>) => (
  <Box flexDirection="row" flexWrap="wrap" gap={gap} style={style} {...props}>
    {React.Children.map(children, (child, index) => {
      if (!React.isValidElement(child)) return child;
      return React.cloneElement(child as React.ReactElement<any>, {
        style: [{ flex: 1, minWidth: `calc(${100 / columns}% - ${gap * (columns - 1) / columns}px` }, (child.props as any).style],
      });
    })}
  </Box>
);

export const Center = ({ children, style, ...props }: { children: React.ReactNode; style?: StyleProp<ViewStyle> } & Omit<BoxProps, 'alignItems' | 'justifyContent' | 'children'>) => (
  <Box alignItems="center" justifyContent="center" style={style} {...props}>
    {children}
  </Box>
);

export const AbsoluteFill = ({ children, style, ...props }: { children: React.ReactNode; style?: StyleProp<ViewStyle> } & Omit<BoxProps, 'position' | 'top' | 'right' | 'bottom' | 'left' | 'children'>) => (
  <Box position="absolute" top={0} right={0} bottom={0} left={0} style={style} {...props}>
    {children}
  </Box>
);