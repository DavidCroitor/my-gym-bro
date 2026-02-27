import { Component, Input, OnDestroy, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Editor, NgxEditorComponent, NgxEditorMenuComponent, NgxEditorModule, Toolbar } from 'ngx-editor';

@Component({
  selector: 'text-editor',
  imports: [FormsModule, NgxEditorModule, NgxEditorComponent, NgxEditorMenuComponent, ReactiveFormsModule],
  standalone: true,
  template: `
    <form [formGroup]="editorForm" (submit)="onSaveButton()">
      <ngx-editor-menu  class="editor-toolbar"
        [editor]="editor"
        [toolbar]="toolbar"> </ngx-editor-menu>
      
        <ngx-editor class="text-editor"
        [editor]="editor"
        formControlName="editorContent"></ngx-editor>

        <button type="submit" class="uniformized-button">Save</button>
      
        </form>
  `,
  styleUrls: ['text-editor.css']
})
export class TextEditor implements OnInit, OnDestroy, OnChanges {
  @Input({required: true}) detailsHTML!:string;
  @Output() savedButtonClicked = new EventEmitter<string>()
  editor!: Editor;
  editorForm!: FormGroup;
  toolbar: Toolbar = [
    [{ heading: ['h1', 'h2', 'h3'] }],
    ['bold', 'italic','underline', 'strike'],
    ['ordered_list', 'bullet_list'],
    ['text_color', 'background_color'],
    ['format_clear', 'indent', 'outdent'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
    ['undo', 'redo']
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['detailsHTML'] && !changes['detailsHTML'].firstChange) {
      this.editorForm.get('editorContent')?.setValue(this.detailsHTML);
    }
  }

  ngOnInit(): void {
    this.editor = new Editor();
    this.editorForm = new FormGroup({
      editorContent: new FormControl(this.detailsHTML)
    })
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  onSaveButton(){
    this.savedButtonClicked.emit(this.editorForm.get('editorContent')?.value)
  }

}