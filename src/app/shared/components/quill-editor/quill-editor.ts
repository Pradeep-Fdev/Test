import {
  Component,
  ElementRef,
  forwardRef,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-quill-editor',
  templateUrl: './quill-editor.html',
  styleUrl: './quill-editor.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => QuillEditor),
      multi: true,
    },
  ],
})
export class QuillEditor implements OnInit, OnChanges, OnDestroy, ControlValueAccessor {
  @ViewChild('container', { static: true }) container!: ElementRef<HTMLDivElement>;

  /** Placeholder text shown when the editor is empty */
  @Input() placeholder = 'Enter text…';
  /** Toolbar preset: 'full' for all options, 'minimal' for basic formatting */
  @Input() toolbar: 'full' | 'minimal' = 'full';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private quill: any = null;
  private value = '';
  private disabled = false;

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    import('quill').then(({ default: Quill }) => {
      const toolbarOptions =
        this.toolbar === 'full'
          ? [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['blockquote', 'code-block'],
              ['link'],
              ['clean'],
            ]
          : [['bold', 'italic', 'underline'], [{ list: 'bullet' }], ['clean']];

      this.quill = new Quill(this.container.nativeElement, {
        theme: 'snow',
        placeholder: this.placeholder,
        modules: { toolbar: toolbarOptions },
      });

      this.quill.on('text-change', () => {
        const html = this.quill.getSemanticHTML();
        this.value = html;
        this.onChange(html);
        this.onTouched();
      });

      if (this.value) {
        this.quill.clipboard.dangerouslyPasteHTML(this.value);
      }

      if (this.disabled) {
        this.quill.disable();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['placeholder'] && this.quill) {
      this.container.nativeElement
        .querySelector('.ql-editor')
        ?.setAttribute('data-placeholder', this.placeholder);
    }
  }

  ngOnDestroy(): void {
    this.quill?.off('text-change');
  }

  // ControlValueAccessor
  writeValue(value: string): void {
    this.value = value ?? '';
    if (this.quill) {
      this.quill.clipboard.dangerouslyPasteHTML(this.value);
    }
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.quill) {
      isDisabled ? this.quill.disable() : this.quill.enable();
    }
  }
}
