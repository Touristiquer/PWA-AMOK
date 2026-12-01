export function prefillConfigForm(config) {
    document.getElementById('userName').value = config.userName || '';
    document.getElementById('userPhone').value = config.userPhone || '';
    const select = document.getElementById('etablissement');

    if (select && config.etablissement) {
        const waitForOptions = () => {
            if (select.options.length > 1) {
                select.value = config.etablissement;
            } else {
                setTimeout(waitForOptions, 100);
            }
        };
        waitForOptions();
    }
}
