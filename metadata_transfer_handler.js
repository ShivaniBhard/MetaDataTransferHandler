const fs = require("fs");
const path = require("path");

const modulesDir = path.join(__dirname, "modules"); 
const allowedProfiles = ["Administrator", "Standard"]; // Define allowed profiles

// List of metadata files to delete
const filesToDelete = [
    "Created_By.fields-meta.json",
     "Created_Time.fields-meta.json",
    "Last_Activity_Time.fields-meta.json",
    "Modified_Time.fields-meta.json",
    "Modified_By.fields-meta.json",
    "Exchange_Rate.fields-meta.json",
    "Locked__s.fields-meta.json",
    "Name.fields-meta.json",
    "Unsubscribed_Mode.fields-meta.json",
    "Unsubscribed_Time.fields-meta.json",
    "Record_Status.fields-meta.json",
    "Owner.fields-meta.json",
    "Tag.fields-meta.json",
    "id.fields-meta.json",
    "Record_Image.fields-meta.json",
    "Email_Opt_Out.fields-meta.json",
    "Currency.fields-meta.json",
    "Record_Status__s.fields-meta.json",
    "Email.fields-meta.json",
    "Secondary_Email.fields-meta.json"
];

const layoutFileName = "Standard__s.layouts-meta.json"; 


function deleteUnwantedFiles() {
    try {
        const modules = fs.readdirSync(modulesDir);

        modules.forEach(module => {
            
            const fieldsDir = path.join(modulesDir, module, "fields");
            const layoutFilePath = path.join(modulesDir, module, "layouts", layoutFileName);

            
            const deleteFilesFromDir = (dir) => {
                if (fs.existsSync(dir)) {
                    filesToDelete.forEach(file => {
                        const filePath = path.join(dir, file);
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                            console.log(` Deleted: ${filePath}`);
                        }
                    });
                }
            };

            
            deleteFilesFromDir(fieldsDir);

           
            if (fs.existsSync(layoutFilePath)) {
                fs.unlinkSync(layoutFilePath);
                console.log(` Deleted: ${layoutFilePath}`);
            }
        });

        console.log(" Cleanup completed.");
    } catch (error) {
        console.error(" Error deleting files:", error);
    }
}


function updateFieldDataTypes() {
    try {
        const modules = fs.readdirSync(modulesDir); 

        modules.forEach(module => {
            const fieldsDir = path.join(modulesDir, module, "fields");

            if (fs.existsSync(fieldsDir)) {
                const fieldFiles = fs.readdirSync(fieldsDir);

                fieldFiles.forEach(file => {
                    const filePath = path.join(fieldsDir, file);

                   
                    let data = JSON.parse(fs.readFileSync(filePath, "utf8"));

                   
                    if (data.data_type === "OwnerLookup" || data.data_type === "Lookup" || data.data_type === "subform" || data.data_type === "formula") {
                        console.log(` Updating datatype in: ${filePath}`);

                        data.data_type = "text"; 

                        
                        fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf8");
                        console.log(` Updated datatype to "text" in ${filePath}`);
                    }
                });
            }
        });

        console.log(" Datatype update completed.");
    } catch (error) {
        console.error(" Error updating field datatypes:", error);
    }
}



function updatePickListValuesAndProfiles() {
    try {
        const modules = fs.readdirSync(modulesDir);

        modules.forEach(module => {
            const fieldsDir = path.join(modulesDir, module, "fields");

            if (!fs.existsSync(fieldsDir)) return;

            const fieldFiles = fs.readdirSync(fieldsDir);

            fieldFiles.forEach(file => {
                const filePath = path.join(fieldsDir, file);
                let data = JSON.parse(fs.readFileSync(filePath, "utf8"));
                let updated = false;

                // Update pick_list_values
                if (data.pick_list_values && Array.isArray(data.pick_list_values)) {
                    data.pick_list_values.forEach(value => {
                        if (value.display_value === "-None-") {
                            value.display_value = "None";
                            updated = true;
                        }

                        if (value.actual_value === "-None-") {
                            value.actual_value = "None";
                            updated = true;
                        }
                    });
                }

                // Filter profile_permissions
                if (data.profile_permissions && Array.isArray(data.profile_permissions)) {
                    const filteredPermissions = data.profile_permissions.filter(permission =>
                        permission.profile && allowedProfiles.includes(permission.profile.api_name)
                    );

                    if (filteredPermissions.length !== data.profile_permissions.length) {
                        data.profile_permissions = filteredPermissions;
                        updated = true;
                    }
                }

                if (updated) {
                    fs.writeFileSync(filePath, JSON.stringify(data, null, 4), "utf8");
                }
            });
        });

    } catch (error) {
        console.error("Error updating files:", error);
    }
}


function cleanModuleMetaFiles() {
    try {
        const modules = fs.readdirSync(modulesDir);

        modules.forEach(module => {
            const metaFilePath = path.join(modulesDir, module, `${module}.modules-meta.json`);
            
            if (fs.existsSync(metaFilePath)) {
                let data = JSON.parse(fs.readFileSync(metaFilePath, "utf8"));
                
                if (data.profiles && Array.isArray(data.profiles)) {
                    const filteredProfiles = data.profiles.filter(profile =>
                        profile.api_name && allowedProfiles.includes(profile.api_name)
                    );

                    if (filteredProfiles.length !== data.profiles.length) {
                        data.profiles = filteredProfiles;
                        fs.writeFileSync(metaFilePath, JSON.stringify(data, null, 4), "utf8");
                        console.log(`Updated profiles in ${metaFilePath}`);
                    }
                }
            }
        });

        console.log("Profile cleanup completed.");
    } catch (error) {
        console.error("Error updating module-meta files:", error);
    }
}






deleteUnwantedFiles();
updateFieldDataTypes();
updatePickListValuesAndProfiles();
cleanModuleMetaFiles();

