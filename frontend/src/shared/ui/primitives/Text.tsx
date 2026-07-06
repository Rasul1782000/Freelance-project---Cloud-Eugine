import React, { useMemo } from 'react';
import { Text as RNText, TextStyle, StyleProp } from 'react-native';
import { useTypography, useColors, useSpacing } from '@theme';

type TypographyScaleKey = keyof ReturnType<typeof useTypography>['scale'];
type ColorToken = keyof ReturnType<typeof useColors>['text'] | 'transparent';
type SpacingToken = keyof ReturnType<typeof useSpacing>;

interface TextProps extends React.ComponentPropsWithoutRef<typeof RNText> {
  variant?: TypographyScaleKey;
  color?: ColorToken;
  weight?: '400' | '500' | '600' | '700';
  family?: 'display' | 'heading' | 'body' | 'label' | 'button' | 'mono';
  size?: number;
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  textDecorationLine?: 'none' | 'underline' | 'line-through' | 'underline line-through';
  opacity?: number;
  maxLines?: number;
  ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip';
  mt?: SpacingToken;
  mb?: SpacingToken;
  ml?: SpacingToken;
  mr?: SpacingToken;
  mx?: SpacingToken;
  my?: SpacingToken;
}

function getColorValue(color: ColorToken | undefined, colors: ReturnType<typeof useColors>) {
  if (!color) return undefined;
  if (color === 'transparent') return 'transparent';
  
  const textColors = colors.text as Record<string, string>;
  const statusColors = colors.status as Record<string, { text: string }>;
  const buttonColors = colors.button as Record<string, { text: string }>;
  const inputColors = colors.input as Record<string, string>;
  
  if (color in textColors) return textColors[color];
  if (color in statusColors) return statusColors[color].text;
  if (color in buttonColors) return buttonColors[color].text;
  if (color in inputColors) return inputColors[color];
  
  return color;
}

function getFontFamily(family: TextProps['family'], typography: ReturnType<typeof useTypography>) {
  if (!family) return typography.fontFamily.body;
  const fontFamilies = typography.fontFamily;
  switch (family) {
    case 'display': return fontFamilies.display;
    case 'heading': return fontFamilies.heading;
    case 'body': return fontFamilies.body;
    case 'label': return fontFamilies.label;
    case 'button': return fontFamilies.button;
    case 'mono': return fontFamilies.mono;
    default: return fontFamilies.body;
  }
}

export const Text = React.forwardRef<React.ComponentRef<typeof RNText>, TextProps>(
  (
    {
      variant,
      color,
      weight,
      family,
      size,
      lineHeight,
      letterSpacing,
      textTransform,
      textAlign,
      textDecorationLine,
      opacity,
      maxLines,
      ellipsizeMode,
      mt, mb, ml, mr, mx, my,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const typography = useTypography();
    const colors = useColors();
    const spacing = useSpacing();

    const computedStyle: TextStyle = useMemo(() => {
      const s: TextStyle = {};

      if (variant && variant in typography.scale) {
        const scale = typography.scale[variant];
        s.fontSize = scale.size;
        s.lineHeight = scale.lineHeight;
        s.fontWeight = scale.weight as TextStyle['fontWeight'];
        s.letterSpacing = scale.letterSpacing ?? 0;
        const scaleTransform = (scale as { textTransform?: TextStyle['textTransform'] }).textTransform;
        if (scaleTransform) s.textTransform = scaleTransform;
        s.fontFamily = getFontFamily(scale.family as TextProps['family'], typography);
      } else {
        if (size !== undefined) s.fontSize = size;
        if (lineHeight !== undefined) s.lineHeight = lineHeight;
        if (letterSpacing !== undefined) s.letterSpacing = letterSpacing;
        if (textTransform !== undefined) s.textTransform = textTransform;
        if (weight !== undefined) s.fontWeight = weight;
        if (family !== undefined) s.fontFamily = getFontFamily(family, typography);
      }

      if (color) s.color = getColorValue(color, colors);
      if (opacity !== undefined) s.opacity = opacity;
      if (textAlign) s.textAlign = textAlign;
      if (textDecorationLine) s.textDecorationLine = textDecorationLine;

      if (mt !== undefined) s.marginTop = spacing[mt];
      if (mb !== undefined) s.marginBottom = spacing[mb];
      if (ml !== undefined) s.marginLeft = spacing[ml];
      if (mr !== undefined) s.marginRight = spacing[mr];
      if (mx !== undefined) { s.marginHorizontal = spacing[mx]; }
      if (my !== undefined) { s.marginVertical = spacing[my]; }

      return s;
    }, [variant, color, weight, family, size, lineHeight, letterSpacing, textTransform, textAlign, textDecorationLine, opacity, mt, mb, ml, mr, mx, my, typography, colors, spacing]);

    return (
      <RNText
        ref={ref}
        style={[computedStyle, style]}
        numberOfLines={maxLines}
        ellipsizeMode={ellipsizeMode}
        {...rest}
      >
        {children}
      </RNText>
    );
  }
);

Text.displayName = 'Text';

export const Heading = ({ variant = 'title', color, style, children, ...props }: { variant?: 'headline' | 'title' | 'heading' | 'subheading'; color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant={variant} color={color} style={style} {...props}>{children}</Text>
);

export const Body = ({ variant = 'body', color, style, children, ...props }: { variant?: 'bodyLg' | 'body' | 'bodySm'; color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant={variant} color={color} style={style} {...props}>{children}</Text>
);

export const Label = ({ variant = 'label', color, style, children, ...props }: { variant?: 'label' | 'caption' | 'overline'; color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant={variant} color={color} style={style} {...props}>{children}</Text>
);

export const ButtonText = ({ color, style, children, ...props }: { color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant="button" color={color} style={style} {...props}>{children}</Text>
);

export const NumberText = ({ variant = 'number', color, style, children, ...props }: { variant?: 'numberXl' | 'numberLg' | 'number' | 'numberSm'; color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant={variant} color={color} family="mono" style={style} {...props}>{children}</Text>
);

export const Caption = ({ color, style, children, ...props }: { color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant="caption" color={color} style={style} {...props}>{children}</Text>
);

export const Overline = ({ color, style, children, ...props }: { color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant="overline" color={color} style={style} {...props}>{children}</Text>
);

export const Link = ({ color = 'link', style, children, ...props }: { color?: ColorToken; style?: StyleProp<TextStyle>; children: React.ReactNode } & Omit<TextProps, 'variant' | 'children'>) => (
  <Text variant="body" color={color} textDecorationLine="underline" style={style} {...props}>{children}</Text>
);