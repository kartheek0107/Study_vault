// components/NoteEditor.jsx - ENHANCED VERSION
import React, { useState, useRef } from 'react';
import { 
  View, 
  TextInput, 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ScrollView,
  Alert,
  Image,
  useColorScheme 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const NoteEditor = ({ value, onSave }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [noteText, setNoteText] = useState(value || '');
  const [images, setImages] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const textInputRef = useRef(null);

  const styles = getStyles(isDark);

  const handleSave = () => {
    onSave(noteText);
    setIsEditing(false);
  };

  const handleImagePicker = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Permission to access camera roll is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const handleCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Permission to access camera is required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const insertFormatting = (prefix, suffix = '') => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    const beforeText = noteText.substring(0, selectionStart);
    const selectedText = noteText.substring(selectionStart, selectionEnd);
    const afterText = noteText.substring(selectionEnd);
    
    const newText = beforeText + prefix + selectedText + suffix + afterText;
    setNoteText(newText);
    
    // Move cursor after the inserted formatting
    setTimeout(() => {
      textInputRef.current?.focus();
      textInputRef.current?.setSelection(
        selectionStart + prefix.length,
        selectionEnd + prefix.length
      );
    }, 100);
  };

  const formatButtons = [
    { icon: 'text', action: () => insertFormatting('**', '**'), label: 'Bold' },
    { icon: 'text-outline', action: () => insertFormatting('*', '*'), label: 'Italic' },
    { icon: 'list', action: () => insertFormatting('\n• '), label: 'Bullet' },
    { icon: 'list-outline', action: () => insertFormatting('\n1. '), label: 'Number' },
    { icon: 'code-slash', action: () => insertFormatting('`', '`'), label: 'Code' },
  ];

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.toolbarContent}>
            {formatButtons.map((button, index) => (
              <TouchableOpacity
                key={index}
                style={styles.toolbarButton}
                onPress={button.action}
              >
                <Ionicons name={button.icon} size={20} color={isDark ? '#FFFFFF' : '#000000'} />
              </TouchableOpacity>
            ))}
            <View style={styles.separator} />
            <TouchableOpacity style={styles.toolbarButton} onPress={handleImagePicker}>
              <Ionicons name="image" size={20} color={isDark ? '#FFFFFF' : '#000000'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton} onPress={handleCamera}>
              <Ionicons name="camera" size={20} color={isDark ? '#FFFFFF' : '#000000'} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Text Editor */}
      <TextInput
        ref={textInputRef}
        style={styles.textInput}
        value={noteText}
        onChangeText={setNoteText}
        multiline
        placeholder="Start typing your notes here..."
        placeholderTextColor={isDark ? '#666666' : '#999999'}
        onSelectionChange={(event) => {
          const { start, end } = event.nativeEvent.selection;
          setSelectionStart(start);
          setSelectionEnd(end);
        }}
        onFocus={() => setIsEditing(true)}
        textAlignVertical="top"
      />

      {/* Images */}
      {images.length > 0 && (
        <View style={styles.imagesContainer}>
          <Text style={styles.imagesTitle}>Attached Images:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.map((uri, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={24} color="#FF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="save" size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>Save Notes</Text>
        </TouchableOpacity>
      </View>

      {/* Formatting Help */}
      {isEditing && (
        <View style={styles.helpContainer}>
          <Text style={styles.helpTitle}>Formatting Help:</Text>
          <Text style={styles.helpText}>
            **Bold** • *Italic* • `Code` • # Heading • • Bullet • 1. Number
          </Text>
        </View>
      )}
    </View>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  container: {
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 10,
    overflow: 'hidden',
  },
  toolbar: {
    backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#48484A' : '#E5E5EA',
  },
  toolbarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  toolbarButton: {
    padding: 8,
    marginHorizontal: 4,
    borderRadius: 6,
    backgroundColor: isDark ? '#48484A' : '#E5E5EA',
  },
  separator: {
    width: 1,
    height: 20,
    backgroundColor: isDark ? '#48484A' : '#C7C7CC',
    marginHorizontal: 8,
  },
  textInput: {
    minHeight: 200,
    maxHeight: 400,
    padding: 15,
    fontSize: 16,
    lineHeight: 24,
    color: isDark ? '#FFFFFF' : '#000000',
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
  },
  imagesContainer: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#48484A' : '#E5E5EA',
  },
  imagesTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: isDark ? '#FFFFFF' : '#000000',
  },
  imageContainer: {
    position: 'relative',
    marginRight: 10,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
    borderRadius: 12,
  },
  actionButtons: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: isDark ? '#48484A' : '#E5E5EA',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpContainer: {
    padding: 15,
    backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
    borderTopWidth: 1,
    borderTopColor: isDark ? '#48484A' : '#E5E5EA',
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: isDark ? '#FFFFFF' : '#000000',
  },
  helpText: {
    fontSize: 12,
    color: isDark ? '#AEAEB2' : '#8E8E93',
    lineHeight: 16,
  },
});

export default NoteEditor;