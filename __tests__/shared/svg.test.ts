import { Platform } from 'react-native';

import { getSvgOptionProps } from '@/shared/utils/svg';

const HTML_TAG_ROLES = ['button', 'list', 'listitem', 'form', 'figure', 'main'];

describe('getSvgOptionProps on native', () => {
  it.each([
    [true, 'Seat 4B, selected'],
    [false, 'Seat 4B'],
  ])('says in the label whether it is selected (%s)', (isSelected, accessibilityLabel) =>
    expect(getSvgOptionProps({ label: 'Seat 4B', isSelected, onPress: jest.fn() })).toMatchObject({
      accessible: true,
      accessibilityLabel,
    }),
  );
});

describe('getSvgOptionProps on web', () => {
  const originalPlatform = Platform.OS;

  beforeEach(() => Object.assign(Platform, { OS: 'web' }));
  afterEach(() => Object.assign(Platform, { OS: originalPlatform }));

  const getProps = (onPress = jest.fn()) =>
    getSvgOptionProps({ label: 'Seat 4B', isSelected: true, onPress }) as Record<string, unknown>;

  it('uses a role that react-native-web keeps inside the SVG', () => {
    expect(HTML_TAG_ROLES).not.toContain(getProps().role);
    expect(getProps()).toMatchObject({ 'aria-label': 'Seat 4B', 'aria-checked': true });
  });

  it.each([
    ['Enter', 1],
    [' ', 1],
    ['a', 0],
  ])('pressing "%s" selects %i time(s)', (key, times) => {
    const onPress = jest.fn();
    const onKeyDown = getProps(onPress).onKeyDown as (event: object) => void;
    onKeyDown({ key, preventDefault: jest.fn() });
    expect(onPress).toHaveBeenCalledTimes(times);
  });
});
