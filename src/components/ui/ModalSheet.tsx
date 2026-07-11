import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ReactNode } from "react";
import { colors, radius, spacing } from "../../theme";
import { bodyStyle, displayStyle, trackedStyle } from "../../theme/typography";
import { Button } from "./Button";

type FormProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  placeholder?: string;
  submitLabel?: string;
  keyboardType?: "default" | "numeric" | "decimal-pad";
  children?: never;
};

type ChildrenProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  value?: never;
  onChange?: never;
  onSubmit?: never;
};

type Props = FormProps | ChildrenProps;

export const ModalSheet = (props: Props) => {
  const { visible, title, subtitle, onClose } = props;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {"children" in props && props.children ? (
            props.children
          ) : (
            <>
              <TextInput
                style={styles.input}
                value={props.value}
                onChangeText={props.onChange}
                placeholder={props.placeholder}
                placeholderTextColor={colors.textMuted}
                keyboardType={props.keyboardType ?? "numeric"}
                autoFocus
              />
              <View style={styles.actions}>
                <Button label="Cancel" variant="secondary" onPress={onClose} style={styles.half} />
                <Button label={props.submitLabel ?? "Save"} onPress={props.onSubmit} style={styles.half} />
              </View>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
    maxHeight: "90%",
  },
  title: { ...displayStyle("h2"), color: colors.text },
  subtitle: { ...bodyStyle("caption"), color: colors.textMuted },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    ...trackedStyle("tracked"),
  },
  actions: { flexDirection: "row", gap: spacing.sm },
  half: { flex: 1 },
});
